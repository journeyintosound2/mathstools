/* =====================================================================
   WHAT THE FOUR PAPERS SHARE: curves on a grid, points and roots in words,
   a parabola and its parts. The pictures (grids, labels that keep clear of
   the lines, small graphs to choose from) and the rows of a form come from
   the Linear Path family.
   ===================================================================== */
const { PQ, numP, valP, vtP, hxP, zerP, mulF, FT, zerF, facP, gpH, fpH, vpH, brH, subP, subF, surdH, toR, negR, LN, UP, yOf, eqH } = RS;
const { CIR, POW, HYP, EXP, PAR, LIN, valK, fitsK, sumK, kindK, cvH, genD, genCH, gridOn, meetK, readK, featOf, KQ, SETS, FEAT, KF, pool2, pool5 } = DF;
const X2 = `${X_}<sup>2</sup>`, Y2 = `${Y_}<sup>2</sup>`, xAx = `${X_}-axis`, yAx = `${Y_}-axis`;
/*@PICTURES@*/

/* ---------- curves on a grid ----------
   a layer { K: a curve from rings.js, c, sw, dash } */
const winK = w => ({ x0:w[0], x1:w[1], y0:w[2], y1:w[3] });
const runsQ = (K, win, n) => K.t === "lin" ? (P => P ? [P] : [])(clipLine(K.L, win)) : DF.runsK(winK(win), K, null, null, n || 80);
const segK = (z, win) => runsQ(z.K, win, 40).flatMap(R => R.slice(1).map((p, i) => [R[i], p]));
const curveSv = (g, win, z) => runsQ(z.K, win).map(P => `<polyline points="${xyP(g, P)}" fill="${z.fill ? z.c || FCOL.f : "none"}" fill-opacity="${z.fill || 0}" stroke="${z.c || FCOL.f}" stroke-width="${z.sw || 3}" stroke-linejoin="round" stroke-linecap="round"${z.dash ? ` stroke-dasharray="${z.dash}"` : ""}/>`).join("");
/* the picture now: picB while a second part is open, pic2 (a function) once the question is settled */
const picNow = it => it.settled && it.pic2 ? it.pic2() : it.steps[0].t === "mt" && it.steps[0].stage === 2 && it.picB ? it.picB() : it.pic;
/* the marks a question gives: a line and a curve give one for how many times, and one for where */
const partsOf = s => s.t === "mt" ? [[s.cat0, s.cOk === true], [s.cat, s.first === true]] : [[s.cat, s.first === true]];
/* an equation as the graph's own name */
const eK = (K, o) => cvH(K, o), eP = p => gpH(p), W8 = [-8, 8, -8, 8], SQ8 = o => Object.assign({ sq:20, fs:12 }, o || {});
/* the tools' boards */
const RSQ = (mq, o) => Object.assign({ eng:"rs", mq }, o), DFQ = (mq, o) => Object.assign({ eng:"df", mq }, o);
const LVA = { sweet:"a", mild:"b", medium:"c", spicy:"d" };
const rsQ = (tab, kind, make, level, ok) => tryQ(() => Object.assign(make(LVA[level]), { tab, kind, lvl:LVA[level] }), ok || (() => true), 900);
const same1 = (a, b) => Math.abs(a - b) < 1e-6;

/* ---------- a parabola and its parts ---------- */
/* p from [a, b, c]: P the parabola, h k the vertex, z the x-intercepts (numbers), zr (fractions, or null), c the y-intercept, f its product if it has one */
function PB(q){ const P = PQ(...q), v = vtP(P), Z = zerP(P); return { q, P, a:q[0], b:q[1], c:q[2], h:v[0].v, k:v[1].v, hr:v[0], kr:v[1], n:Z.n, z:Z.v, zr:Z.r, sd:Z.sd, f:facP(P), up:q[0] > 0, K:PAR(P) }; }
/* brackets round a fraction are as tall as it is */
const BBR = h => h.replace(/\(([^()]*class="fr"[^()]*)\)/g, '<span class="bb">(</span>$1<span class="bb">)</span>');
const PT0 = (x, y) => Number.isInteger(x) && Number.isInteger(y) ? PTH([x, y]) : EQ0(BBR(`(${ratH(toR(x))}, ${ratH(toR(y))})`)), PRR = q => EQ0(BBR(`(${ratH(q[0])}, ${ratH(q[1])})`));
/* the window that shows everything worth finding */
const winPB = (B, o) => { const P = [[0, B.c], [B.h, B.k], [2 * B.h, B.c]].concat(B.n ? B.z.map(x => [x, 0]) : []); return winF(P, Object.assign({ pad:1, min:[11, 10] }, o || {})); };
const axE = h => EQ0(`${X_} = ${typeof h === "number" ? vs(h) : ratH(h)}`);
/* −b/2a, worked out */
const hW = B => `${NW(`${X_} = ${FR(`${MINUS}${LV("b")}`, `2${LV("a")}`)}`)} ${NW(`= ${FR(vs(-B.b), vs(2 * B.a))}`)}${(B.hr.d > 1 && B.hr.d === Math.abs(2 * B.a) && B.hr.n === -B.b * Math.sign(B.a)) ? "" : ` ${NW(`= ${ratH(B.hr)}`)}`}`;
/* a sentence that puts a number in: when x = 3, y = 3² − 6 × 3 + 5 = −4 */
const putW = (B, x) => `${NW(`${Y_} =`)} ${RS.subW ? RS.subW(B.P, x) : subP(B.P, x)} ${NW(`= ${ratH(valP(B.P, x))}`)}`;
const opW = up => up ? "upwards" : "downwards";
const NTI = ["never", "once", "twice"], NTIC = ["Never", "Once", "Twice"];
const rootsSay = B => B.n === 0 ? `It never meets the ${xAx}` : B.n === 1 ? `It touches the ${xAx} at ${EQ0(ratH(B.zr[0]))}` : B.zr ? `It crosses the ${xAx} at ${EQ0(ratH(B.zr[0]))} and ${EQ0(ratH(B.zr[1]))}` : `It crosses the ${xAx} at ${EQ0(`${X_} = ${surdH(B.sd)}`)}`;
/* a whole-number equation: divided by what its numbers share, with the first one positive */
function tidyQ(p){ const D = [p.a, p.b, p.c].reduce((m, r) => m * r.d / gcdN(m, r.d), 1), L = [p.a, p.b, p.c].map(r => Math.round(r.v * D)), g = L.reduce((a, b) => gcdN(a, b), 0) || 1, s = L[0] < 0 ? -1 : 1; return L.map(v => v * s / g + 0); }
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b) [a, b] = [b, a % b]; return a; };
/* ax² + bx + c = 0 */
const q0H = q => EQ0(`${gpH(PQ(...q), { bare:true }).replace(/^<span class="nw(?: eqn)?">|<\/span>$/g, "")} = 0`);
const discH = q => `${NW(`${nP(q[1])}<sup>2</sup> − 4 × ${nP(q[0])} × ${nP(q[2])}`)} ${NW(`= ${vs(q[1] * q[1] - 4 * q[0] * q[2])}`)}`;
const NZQ = (a, b) => { let v = 0; while(!v) v = rnd(a, b); return v; }, nH = v => ratH(toR(v));
/* a question that is a drawing itself has the whole card: no board beside it */
const alone = o => Object.assign({}, o, { mq:null });
/* a box under a root sign that is drawn round it */
const RTB = h => `<span class="rtB"><svg class="rtT" viewBox="0 0 16 40" preserveAspectRatio="none" aria-hidden="true"><path d="M1,24L4.5,21.5L9.5,38L15.2,1.2" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span class="rtI">${h}</span></span>`;
/* the board waits for the answer, and the question has a picture: on a wide screen the picture has the board's place, large */
const inPanel = it => !!(it.mq && it.after && !it.same && picNow(it)), hasPanelPic = it => !!(it.mq && it.after && !it.same && (it.pic || it.picB));
function gatePic(it, g){
  let e = $("gatePic"); if(!e){ e = document.createElement("div"); e.id = "gatePic"; e.className = "gatePic"; $("gate").appendChild(e); }
  const show = g && inPanel(it), sig = show ? `${Q.i}|${it.steps[0].stage || 0}` : "", s = it.steps[0]; $("gate").classList.toggle("hasPic", !!show);
  if(e.dataset.sig !== sig){ e.dataset.sig = sig; e.innerHTML = show ? picNow(it).replace(/\bid="([^"]+)"/g, 'id="$1P"').replace(/url\(#([^)]+)\)/g, "url(#$1P)") : ""; }
  const w = s.t === "mt" && s.stage === 1 ? "Sketch them in your book first. How many times do they meet?" : "Check your answer first. Then the model from the teaching tool shows why."; if($("gateP").textContent !== w) $("gateP").textContent = w;
}
/* the words between two boxes stay together */
const SEGW = L => /rtB|class="bw"/.test(L) ? L : L.split(/(@\d@)/).map(t => /^@\d@$/.test(t) || !t.trim() ? t : `<span class="seg">${t.trim()}</span>`).join("");
