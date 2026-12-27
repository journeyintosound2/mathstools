/* =====================================================================
   WHAT THE FOUR PAPERS SHARE: figures on a card (drawn by the tools' own
   figS, tools/relate/figs.js), triangles and quadrilaterals to make, exact
   geometry on a grid of dots, and the words.
   INCLUSIVE names (Jeff, 19 Dec): isosceles is at least two equal sides, a
   trapezium has at least one pair of parallel sides, a square is a
   rectangle and a rhombus.
   ===================================================================== */
const FX = WC || SQE || MB;
const { RZ, rzW, triAA, triSS, turnP, centred, mid0, eqAt, kindS, kindA, sidesOf, angsOf, paQ, rhQ, reQ, sqQ, kiQ, trQ, QD, fxQ, namesQ, shapeQ, UPN, KIN, QN, turnQ, viewIn, figW, anF, meetF } = FX;
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = () => Math.random() < .5;
const CQ = { ok:"#15803d", okF:"#bbf7d0", bad:"#dc2626", badF:"#fecaca", pick:"#6d28d9", pickF:"#ddd6fe", ink:"#0f172a", line:"#334155", soft:"#94a3b8", grid:"#cbd5e1", eq:"#6d28d9", ra:"#c2410c", par:"#0f766e", hot:"#c2410c", x:"#db2777" };
const TL3 = ["ABC", "PQR", "DEF", "XYZ", "KLM", "RST", "GHJ"], TL4 = ["PQRS", "KLMN", "EFGH", "WXYZ", "JKLM"], nwm = s => `<span class="nw">${s}</span>`, TRN = [30, 55, 105, 140, 160, 200, 235, 290, 325];
const tl3 = level => level === "sweet" ? "ABC" : pick(TL3.slice(1)), tl4 = level => level === "sweet" ? "ABCD" : pick(TL4), trnL = level => level === "sweet" ? 0 : pick(TRN);
/* names of parts, for letters n: a side by its opposite corner (triangle) or its number (quadrilateral), an angle by its corner */
const S3 = [[1, 2], [0, 2], [0, 1]], S4Q = [[0, 1], [1, 2], [3, 2], [0, 3]], K3 = ["BC", "AC", "AB"], K4 = ["AB", "BC", "DC", "AD"], Z3 = ["BAC", "ABC", "ACB"], Z4 = ["BAD", "ABC", "BCD", "ADC"], LT4 = "ABCD";
const sd3 = (n, i) => nwm(S3[i].map(k => n[k]).join("")), sd4 = (n, i) => nwm(S4Q[i].map(k => n[k]).join("")), an1 = c => nwm(`∠${c}`), tri_ = n => nwm(`△${n}`), eqN = (a, b) => nwm(`${plainT(a)} = ${plainT(b)}`), prN = (a, b) => nwm(`${plainT(a)} ∥ ${plainT(b)}`), dgN = v => nwm(`${vs(v)}°`), cmN = v => nwm(`${vs(v)}\u00a0cm`);
const aA = w => (/^[aeiou]/.test(plainT(w)) ? "an " : "a ") + w, plQ = z => z === "rhombus" ? "rhombuses" : z === "square" ? "squares" : z + "s", listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1];
const KSW = { e:"equilateral", i:"isosceles", s:"scalene" }, KAW = { a:"acute-angled", r:"right-angled", o:"obtuse-angled" };

/* ---------- a figure for the card ----------
   triFig(P, o): n letters · t ticks on [BC, CA, AB] · a arcs at each corner · box corners with a right-angle box · al words in the angles · sl words on the sides
   quaFig(P, o): the same for [AB, BC, DC, AD], with ar arrows · dg draw the diagonals (M is where they cross) · dt ticks on AM, BM, CM, DM · db a right-angle box at M */
const markZ = (o, i, z, an) => { const e = {}; if(o.box && o.box.includes(i)) e.box = 1; if(o.a && o.a[i]) Object.assign(e, { n:o.a[i], c:CQ.eq }); if(o.al && o.al[i]){ e.l = o.al[i]; if(!e.c) e.c = /x/.test(o.al[i]) ? CQ.x : CQ.line; if(/x/.test(o.al[i])) e.f = .16; } if(Object.keys(e).length) an[z] = e; };
function triFig(P, o){ o = o || {}; const F0 = { p:{ A:P[0], B:P[1], C:P[2] }, nm:o.n ? { A:o.n[0], B:o.n[1], C:o.n[2] } : null, fill:["ABC"], seg:["BC", "AC", "AB"], t:{}, an:{}, sl:{} }; if(!F0.nm) delete F0.nm; if(o.no) F0.no = "ABC"; upTo(3).forEach(i => { if(o.t && o.t[i]) F0.t[K3[i]] = o.t[i]; if(o.sl && o.sl[i]) F0.sl[K3[i]] = o.sl[i]; markZ(o, i, Z3[i], F0.an); }); return F0; }
function quaFig(P, o){
  o = o || {}; const F0 = { p:{ A:P[0], B:P[1], C:P[2], D:P[3] }, fill:["ABCD"], seg:K4.slice(), t:{}, ar:{}, an:{}, sl:{} }; if(o.n) F0.nm = Object.fromEntries(upTo(4).map(i => [LT4[i], o.n[i]]));
  upTo(4).forEach(i => { if(o.t && o.t[i]) F0.t[K4[i]] = o.t[i]; if(o.ar && o.ar[i]) F0.ar[K4[i]] = o.ar[i]; if(o.sl && o.sl[i]) F0.sl[K4[i]] = o.sl[i]; markZ(o, i, Z4[i], F0.an); });
  if(o.dg){ const m = meetF(P[0], P[2], P[1], P[3]); F0.p.M = m; if(!o.nM) F0.no = "M"; else if(F0.nm) F0.nm.M = o.nM; const c = { c:"#1d4ed8", w:.85, z:1 }; F0.seg = F0.seg.concat([["AC", c], ["BD", c]]); if(o.dt) ["AM", "BM", "CM", "DM"].forEach((s, i) => { if(o.dt[i]) F0.t[s] = o.dt[i]; }); if(o.db) F0.an.BMC = { box:1 }; }
  return F0;
}
/* its drawing: the inside of the svg, where every point is, and the size. o: W the widest, H the highest, u the size of the letters */
function figD(F0, o){
  o = o || {}; const G = FX.G, sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e, obst:G.obst }, u = o.u || 15, px = o.px == null ? u * 1.9 : o.px, w0 = o.win || figW([F0], 0), a = (w0.y1 - w0.y0) / (w0.x1 - w0.x0), W = o.W || 400, H = o.H || 250, s = Math.min((W - 2 * px) / (w0.x1 - w0.x0), (H - 2 * px) / (w0.y1 - w0.y0)), w = s * (w0.x1 - w0.x0) + 2 * px, h = s * (w0.y1 - w0.y0) + 2 * px; let inner = "", q = null; void a;
  Object.assign(G, { W:w, H:h, u, wide:false, card:true, e:1, rc:null });
  try{ const sp = [], V = viewIn({ x:px, y:px, w:w - 2 * px, h:h - 2 * px }, w0), L = [[], [], [], [], []]; q = FX.figS(sp, "f", V, F0, o.fo || {}); if(o.more) o.more(sp, V, q); FX.setChips(sp); FX.declutter(sp).forEach(z => { const t = FX.renderSprite(z); if(t) L[clamp(z.z == null ? 1 : z.z, 0, 4)].push(t); }); inner = L.map(z => z.join("")).join(""); }
  finally { Object.keys(sv).forEach(k => { if(sv[k] === undefined) delete G[k]; else G[k] = sv[k]; }); picDirty = true; }
  return { inner, q, W:w, H:h, u, F:F0 };
}
const svgF = (D, cls, aria, a) => `<svg class="pcPic ePic gfP ${cls || ""}" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="${esc(aria || "The figure for this question")}"${a || ""}>${D.inner}</svg>`;
const figP = (F0, o) => { o = o || {}; const D = figD(F0, o); return svgF(D, o.cls, o.aria, ` style="--vw:${Math.round(D.W)}"`); };
/* a small one, to choose from */
const figO = (F0, name, px) => ({ svg:svgF(figD(F0, { W:186, H:122, u:14.5, px:px == null ? 15 : px }), "gfO"), name });
/* two or more side by side, each with a line under it */
const rowF_ = (L, cls) => `<div class="gfRow ${cls || ""}">${L.map(([h, t]) => `<figure>${h}${t ? `<figcaption>${t}</figcaption>` : ""}</figure>`).join("")}</div>`;

/* ---------- triangles ---------- */
const spin = (P, d) => { const Q = P.length === 3 ? centred(P) : mid0(P); return d ? Q.map(p => turnP(p, d)) : Q; };
const triA = (a, d, z) => spin(triAA(a[0], a[1], a[2], z || 9), d);
/* angles for a kind. The special corner is v */
const angK = (ka, ks, v) => { v = v == null ? rnd(0, 2) : v; const i = (v + 1) % 3, j = (v + 2) % 3, a = []; if(ks === "e") return [60, 60, 60]; if(ks === "i"){ a[v] = ka === "r" ? 90 : ka === "o" ? pick([100, 104, 110, 116, 120, 130]) : pick([30, 36, 40, 44, 50, 70, 76, 80]); a[i] = a[j] = (180 - a[v]) / 2; return a; } const z = ka === "r" ? 90 : ka === "o" ? pick([100, 105, 110, 118, 125]) : pick([72, 75, 78, 80, 84]); a[v] = z; const r = 180 - z; let x; do { x = ka === "a" ? rnd(r - 86, 86) : rnd(18, r - 18); } while(Math.abs(x - (r - x)) < 12 || Math.abs(x - z) < 9 || Math.abs(r - x - z) < 9 || ka === "a" && (x < 34 || r - x < 34)); a[i] = x; a[j] = r - x; return a; };
const tikV = v => [0, 1, 2].map(i => i === v ? 0 : 1);

/* ---------- on a grid of dots everything is exact ---------- */
const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, crG = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), dtG = (a, b, c) => (b[0] - a[0]) * (c[0] - a[0]) + (b[1] - a[1]) * (c[1] - a[1]);
const flat3 = P => crG(P[0], P[1], P[2]) === 0;
/* { s "e" "i" "s", a "a" "r" "o", eq the corners where two equal sides meet, v the largest angle's corner } */
function kind3G(P){ if(flat3(P)) return null; const L = [d2(P[1], P[2]), d2(P[2], P[0]), d2(P[0], P[1])], eq = [0, 1, 2].filter(i => L[(i + 1) % 3] === L[(i + 2) % 3]), D = [0, 1, 2].map(i => dtG(P[i], P[(i + 1) % 3], P[(i + 2) % 3])), o = D.findIndex(x => x < 0), r = D.findIndex(x => x === 0); return { s:eq.length === 3 ? "e" : eq.length ? "i" : "s", a:o >= 0 ? "o" : r >= 0 ? "r" : "a", eq, v:o >= 0 ? o : r >= 0 ? r : L.indexOf(Math.max(...L)), L }; }
/* a quadrilateral on dots, in order: what is true of it */
function kind4G(P){
  const v = (a, b) => [P[b][0] - P[a][0], P[b][1] - P[a][1]], cr = (a, b) => a[0] * b[1] - a[1] * b[0], dt = (a, b) => a[0] * b[0] + a[1] * b[1], T = [0, 1, 2, 3].map(i => crG(P[i], P[(i + 1) % 4], P[(i + 2) % 4])), sg = T.map(Math.sign);
  const X = (a, b, c, d) => { const s = (p, q, r) => Math.sign(crG(p, q, r)); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  if(X(P[0], P[1], P[2], P[3]) || X(P[1], P[2], P[3], P[0])) return { k:"x" }; if(sg.includes(0) || new Set(P.map(String)).size < 4) return { k:"f" };
  const pos = sg.filter(x => x > 0).length; if(pos !== 4 && pos !== 0) return { k:"n", v:(sg.indexOf(pos > 2 ? -1 : 1) + 1) % 4 };
  const L = [d2(P[0], P[1]), d2(P[1], P[2]), d2(P[3], P[2]), d2(P[0], P[3])], par = [cr(v(0, 1), v(3, 2)) === 0, cr(v(1, 2), v(0, 3)) === 0], ra = [0, 1, 2, 3].map(i => dtG(P[i], P[(i + 1) % 4], P[(i + 3) % 4]) === 0), all = L.every(x => x === L[0]), R = ra.every(x => x), kit = L[0] === L[3] && L[1] === L[2] || L[0] === L[1] && L[2] === L[3], deq = d2(P[0], P[2]) === d2(P[1], P[3]), dpp = dt(v(0, 2), v(1, 3)) === 0, T_ = { square:R && all, rectangle:R, rhombus:all, parallelogram:par[0] && par[1], kite:kit, trapezium:par[0] || par[1] }, names = QN.filter(n => T_[n]);
  return { k:"c", L, par, ra, all, kit, deq, dpp, names, best:names[0] || "quadrilateral" };
}

/* ---------- fields and choices ---------- */
const slipA = (ans, L) => slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0])));
const Fd = (ans, L, o) => F(ans, Object.assign({ unit:"°", al:"The size of the angle", slips:slipA(ans, L) }, o || {}));
const Fc = (ans, L, o) => F(ans, Object.assign({ unit:"cm", al:"The length", slips:slipA(ans, L) }, o || {}));
const Fn = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", slips:slipA(ans, L) }, o || {}));
/* rows of a form: a choice, the right one first · yes or no · a number */
const rowPick = (lab, list, keep) => { const L = []; list.filter(Boolean).forEach(z => { if(!L.some(y => y[1] === z[0])) L.push(["abcdef"[L.length], z[0], z[1]]); }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
/* choices that keep their order: L = [[words, why not] …], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowF = (lab, field) => ({ lab, field:Object.assign(field, { al:plainT(lab) }) });
/* choices with a reason for each: the right one first. n: how many to show (the right one and the first of the rest) */
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainT(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 4)));
const chN = level => level === "sweet" ? 3 : 4;
const mqOf = (eng, mq, o) => Object.assign({ eng, mq:Object.assign({ l:"sweet" }, mq) }, o || {});
/* what was wrong with what somebody said? Z: { q, L:[[right reason], [wrong, why] …], w, … } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(z.who || pick(PEOPLE), z.q)}${z.ask || "That isn’t right. What went wrong?"}`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* statements: always, sometimes or never. B = [[words, "a" "s" "n", why] …] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
/* several statements in one question: each has a number, and so does its reason */
const rwN = i => `<b class="rwN">${i + 1}</b>`, whyL = L => L.map((h, i) => `<span class="whL">${rwN(i)}<span>${h}</span></span>`).join("");
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : []).filter(Boolean)); return SORTQ(Object.assign({ keep:true, why:() => whyL(L.map(z => z[2])), nudge:"Draw one, and try to pull it out of shape.", sig:L.map(z => z[0]).join() }, o), L.map((z, i) => [rwN(i) + z[0], z[1]]), AS_N); };
/* the boards of the three tools, in the parts a question uses */
const wcQ = (tab, mq, o) => mqOf("wc", Object.assign({ tab }, mq), o), sqQ_ = (tab, mq, o) => mqOf("sq", Object.assign({ tab }, mq), o), mbQ = (tab, mq, o) => mqOf("mb", Object.assign({ tab }, mq), o);
/* the three teaching tools, as the model’s panel names them */
const VIEW = { wc:"Where Can C Go?", sq:"Is a Square a Rectangle?", mb:"Must It Be?" };
