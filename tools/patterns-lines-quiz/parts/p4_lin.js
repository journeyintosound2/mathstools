/* =====================================================================
   WHAT THE FIVE PAPERS SHARE. The START is y when x is 0 (blue); the STEP
   is how much y changes each time x goes up by 1 (orange); an answer is
   green. An equation can be typed any way round.
   ===================================================================== */
const KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"], ST = ENG.st;
Object.assign(VIEW, { bt:"What’s Between?", fz:"What Is Figure 0?", w3:"Where Is the 3?", rm:"Is There Room for One More?", wf:"Who’s in Front?" });
const tQ = eng => (mq, o) => mqOf(eng, Object.assign({}, mq), Object.assign({ view:VIEW[eng] }, o)), btQ = tQ("bt"), fzQ = tQ("fz"), w3Q = tQ("w3"), rmQ = tQ("rm"), wfQ = tQ("wf");
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const LB = t => `<span class="ansW">${t}</span>`, BS = t => `<b class="cStart">${t}</b>`, OS = t => `<b class="cStep">${t}</b>`, GA = t => `<b>${t}</b>`, xe = v => `<span class="nw">${X_} = ${vs(v, 4)}</span>`, ye = v => `<span class="nw">${Y_} = ${vs(v, 4)}</span>`, eqP = (m, b, o) => LP.eq(m, b, o), eqC = (m, b, o) => LP.eq(m, b, Object.assign({ col:1 }, o)), pH = p => LP.pt(p), nP = v => vs(v, 4), yv = (m, b, x) => LP.yAt(m, b, x), nm1 = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2);
const upD = m => m < 0 ? "down" : "up", stW = m => `${upD(m)} ${vs(Math.abs(m), 3)}`, sgn = v => (v < 0 ? MINUS : "+") + vs(Math.abs(v), 4), SQP = (L, o) => LP.seq(L, o), ptsOf = (m, b, X) => X.map(x => [x, yv(m, b, x)]);
const TBL = (xs, ys, o) => LP.tab(xs, ys, o), HT = (a, b, o) => LP.graph(a, Object.assign({}, b, o));
/* names for a row of figures */
const nounN = (id, n) => ST.nounP(id, n), capN = id => cap(nounN(id, 2));

/* ---------- reading an equation: y = 3x + 2 · 2 + 3x = y · y − 2 = 3x · y = x/2 + 1. → { m, b } or { err } ---------- */
const EQM = { empty:"Type your equation first.", eq:"An equation has an equals sign. Start with y =.", two:"There is more than one equals sign.", let:"Use only x and y.", pow:"There are no squares in this rule: x is only multiplied by a number.", read:"That can’t be read as an equation yet. Try it like this: y = 2x + 1.", noy:"There is no y in it. Start with y =.", zero:"You can’t divide by 0.", nox:"There is no x in it. What happens to y as x grows?" };
function linOf(t){
  let i = 0; const E = c => { throw { c }; }, T = []; const re = /\s*(\d+\.?\d*|\.\d+|[a-z]|[-+*\/()])/y; while(i < t.length){ if(/^\s*$/.test(t.slice(i))) break; re.lastIndex = i; const k = re.exec(t); if(!k) E("read"); T.push(k[1]); i = re.lastIndex; }
  let p = 0; const K = v => ({ x:0, y:0, c:v }), add = (a, b, s) => ({ x:a.x + s * b.x, y:a.y + s * b.y, c:a.c + s * b.c }), num = a => !a.x && !a.y, sc = (a, k) => ({ x:a.x * k, y:a.y * k, c:a.c * k }), mul = (a, b) => num(a) ? sc(b, a.c) : num(b) ? sc(a, b.c) : E("pow"), div = (a, b) => !num(b) ? E("read") : b.c ? sc(a, 1 / b.c) : E("zero");
  const atom = () => { const k = T[p++]; if(k == null) E("read"); if(k === "("){ const v = expr(); if(T[p++] !== ")") E("read"); return v; } if(k === "-") return sc(atom(), -1); if(k === "+") return atom(); if(/^[\d.]/.test(k)) return K(parseFloat(k)); if(k === "x") return { x:1, y:0, c:0 }; if(k === "y") return { x:0, y:1, c:0 }; return E(/^[a-z]$/.test(k) ? "let" : "read"); };
  const term = () => { let v = atom(); while(p < T.length){ const k = T[p]; if(k === "*"){ p++; v = mul(v, atom()); } else if(k === "/"){ p++; v = div(v, atom()); } else if(k === "(" || /^[a-z\d.]/.test(k)){ if(/^[\d.]/.test(k) && /^[\d.]/.test(T[p - 1])) E("read"); v = mul(v, atom()); } else break; } return v; };
  const expr = () => { let v = term(); while(T[p] === "+" || T[p] === "-"){ const s = T[p++] === "+" ? 1 : -1; v = add(v, term(), s); } return v; };
  const v = expr(); if(p < T.length) E("read"); return v;
}
function readEq(raw){
  let t = String(raw == null ? "" : raw).toLowerCase().replace(CLEAN_MINUS, "-").replace(/[\u00a0\u2009\u202f]/g, " ").replace(/[×·∙⋅]/g, "*").replace(/÷/g, "/").replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, c => { const [n, d] = VULG[c]; return `(${n}/${d})`; }).trim(); if(!t) return { err:"empty" };
  if(/[²³^]/.test(t)) return { err:"pow" }; const S2 = t.split("="); if(S2.length < 2) return { err:"eq" }; if(S2.length > 2) return { err:"two" }; if(!S2[0].trim() || !S2[1].trim()) return { err:"read" };
  try{ const a = linOf(S2[0]), b = linOf(S2[1]), A = a.x - b.x, B = a.y - b.y, C = a.c - b.c; if(Math.abs(B) < 1e-12) return { err:"noy" }; return { m:r10(-A / B), b:r10(-C / B) }; } catch(e){ if(e && e.c) return { err:e.c }; throw e; }
}
/* what sort of slip: the start and the step changed over, y = x + 3 for y = 3x + …, figure 1 taken for the start, the wrong direction */
const EQX = (o, m, b, slips) => EQNQ(o, { m, b }, slips), eqHint = s => { const L = s.L, z = eqv(L.m, 2) && eqv(L.b, 1); return `Any way round: ${NW(z ? "y = 4x + 5" : "y = 2x + 1")} or ${NW(z ? "y = 5 + 4x" : "y = 1 + 2x")}.`; };
function eqSay(A, B, s){
  const { m, b } = A, sm = eqv(B.m, m), sb = eqv(B.b, b), y1 = r6(m + b), W0 = s && s.w0 || `Put ${xe(0)} in: that gives ${vs(B.b, 3)}.`;
  if(sm && eqv(B.b, y1)) return `The step is right. But ${vs(y1, 3)} goes with ${xe(1)}. The start goes with ${xe(0)}, one step back.`;
  if(sm) return `The step is right. Check the start. ${W0}`; if(m !== b && eqv(B.m, b) && eqv(B.b, m)) return `The start and the step have changed places. The number that multiplies ${X_} is the step.`;
  if(eqv(B.m, 1) && eqv(B.b, m)) return `That adds ${vs(m, 3)} to every ${X_}, once. When ${X_} goes up by 1, ${Y_} has to go up by ${vs(m, 3)}, so ${X_} is multiplied by ${vs(m, 3)}.`;
  if(sb && eqv(B.m, -m)) return `The start is right. But ${Y_} goes ${upD(m)} as ${X_} grows, not ${upD(-m)}.`; if(sb) return `The start is right. Check the step: when ${X_} goes up by 1, how much does ${Y_} change?`;
  if(eqv(B.m, -m) && eqv(B.b, -b)) return "Every sign has been turned round. Try the equation with one of the points."; return "";
}
function markEqn(it, s){
  if(empty(s.vals[0])) return { invalid:EQM.empty }; const r = readEq(s.vals[0]);
  if(r.err === "eq"){ const z = readEq("y=" + s.vals[0]); if(!z.err && eqv(z.m, s.L.m) && eqv(z.b, s.L.b)) return { nudge:"That is the right side of it. Now make it an equation: start with y =." }; }
  if(r.err) return { invalid:EQM[r.err] }; if(eqv(r.m, s.L.m) && eqv(r.b, s.L.b)) return { ok:true, marks:[true] };
  if(eqv(r.m, 0) && s.L.m) return { invalid:EQM.nox }; const sl = (s.slips || []).find(z => eqv(z[0], r.m) && eqv(z[1], r.b)), msg = sl ? sl[2] : eqSay(s.L, r, s); return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
/* ---------- the wrong equations people write for y = mx + b, each with its reason ---------- */
function eqWrong(m, b, o){
  o = o || {}; const E = (M_, B_) => eqP(M_, B_, o), y1 = r6(m + b), say = (M_, B_) => eqSay({ m, b }, { m:M_, b:B_ }), L = [];
  if(m !== b && b > 0 && m > 0) L.push([E(b, m), say(b, m)]); if(m > 0) L.push([E(1, m), say(1, m)]); if(b) L.push([E(m, y1), say(m, y1)]); if(m < 0) L.push([E(-m, b), say(-m, b)]); if(m < 0 && b > 0) L.push([E(-m, -b), `That takes ${vs(b)} away from ${sideW(-m)}. It is the other way round: start with ${vs(b)} and take away.`]);
  L.push([E(m, r6(b + (m < 0 ? -m : m) + (b ? 0 : 1))), say(m, r6(b + Math.abs(m)))], [E(m, r6(b - 1) || 1), say(m, r6(b - 1) || 1)], [E(m + (m > 0 ? 1 : -1), b), say(m + (m > 0 ? 1 : -1), b)]); const k = eqT_(m, b, o); return L.filter(z => plainM(z[0]) !== k);
}
const eqT_ = (m, b, o) => plainM(eqP(m, b, o)), sideW = m => `<span class="nw">${LP.side(m, 0)}</span>`;
/* ---------- how the start and the step show in each of the five ---------- */
const HOWW = (m, b, k, w) => ({ pat:`The first number is ${BS(vs(b))}, so that is the start. Each jump is ${OS(sgn(m))}, so that is the step.`, tab:`Under ${xe(0)} there is ${BS(vs(b))}: the start. Each time ${X_} goes up by 1, ${Y_} goes ${OS(stW(m))}: the step.`, prs:`In ${pH([0, b])}, ${X_} is 0, so the start is ${BS(vs(b))}. Each time ${X_} goes up by 1, ${Y_} goes ${OS(stW(m))}.`, lin:`The line crosses the ${Y_}-axis at ${BS(vs(b))}: the start. ${w > 1 ? `Go ${w} across, and it goes ${stW(r6(w * m))}. For 1 across that is ${OS(vs(m))}: the step.` : `Go 1 across, and it goes ${OS(stW(m))}: the step.`}` })[k];
/* ---------- things to tap ---------- */
/* the columns of a table */
const tabPk = (xs, ys, o) => { o = o || {}; const w = o.w || 58, h = 44, hw = 42; return { W:hw + xs.length * w + 12, H:2 * h + 14, bg:`<rect x="6" y="6" width="${hw + xs.length * w}" height="${2 * h}" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/>`, C:xs.map((x, i) => ({ x:6 + hw + i * w, y:6, w, h:2 * h, r:6, al:`${vs(x)} and ${typeof ys[i] === "number" ? vs(ys[i]) : "a number that isn’t shown"}` })), top:i => txG(6 + hw + (i + .5) * w, 35, vs(xs[i]), 20, COLF.mut) + txG(6 + hw + (i + .5) * w, 35 + h, typeof ys[i] === "number" ? vs(ys[i]) : ys[i], 21, COLF.ink) + (i ? "" : txG(6 + hw / 2, 35, "x", 20, COLF.line, "middle", "itv") + txG(6 + hw / 2, 35 + h, "y", 20, COLF.line, "middle", "itv") + `<path d="M${6 + hw} 6v${2 * h}" stroke="#94a3b8" stroke-width="1.6"/>`) }; };
/* the numbers of a pattern, with their figures under them */
const seqPk = (L, o) => { o = o || {}; const G = rowPk(L.map(v => vs(v)), { w:o.w || 62, h:46, g:8, fs:23 }), f = o.from || 0; return Object.assign(G, { H:G.H + 18, bg:L.map((v, i) => txG(G.C[i].x + G.C[i].w / 2, 70, i ? f + i : `Figure ${f}`, 13, COLF.mut, "middle", "ui")).join("") }); };
/* pairs */
const prsPk = (L, o) => rowPk(L.map(p => LP.ptT(p)), Object.assign({ w:88, h:46, g:8, fs:20, per:4 }, o));
/* pieces of an equation: [["y", 0], ["= ", 0], ["3", 1], …]; only the ones marked 1 can be tapped */
const eqPk = (T, o) => { const fs = 34, ws = T.map(t => Math.max(chW(t[0], fs) + 12, t[1] ? 44 : 10)); let x = 8; const X = ws.map(w => { const a = x; x += w + 4; return a; }), C = [], bg = T.map((t, i) => t[1] ? "" : txG(X[i] + ws[i] / 2, 46, t[0], fs, COLF.ink, "middle", /[xy]/.test(t[0]) ? "itv" : "")).join(""), at = []; T.forEach((t, i) => { if(t[1]){ C.push({ x:X[i], y:8, w:ws[i], h:52, r:10, al:t[0] }); at.push(i); } }); return { W:x + 4, H:68, bg, C, top:k => txG(C[k].x + C[k].w / 2, 46, T[at[k]][0], fs, COLF.ink, "middle", /[xy]/.test(T[at[k]][0]) ? "itv" : "") }; };
/* one thing to tap: whys[i] says why another one is wrong */
const TAP1 = (o, G, sol, whys, z) => PKQ(o, Object.assign({ G, sol:[sol], one:true, max:1, how:"Tap one of them.", what:["one", "of them"], none:"Tap one of them first.", chk:on => on[0] === sol ? true : (whys && (whys[on[0]] || whys.d)) || "Not that one." }, z || {}));
/* ---------- plotting: the plane of a line, and the check of points that have to be on it ---------- */
const plW = (L, xr, o) => LP.win(L, xr, Object.assign({ W:400, H:330 }, o));
const onLn = (m, b, P) => P.every(p => eqv(yv(m, b, p[0]), p[1]));
/* two points of a line: any two that fit */
function lineTo(o, m, b, W, z){
  const S0 = [], [x0, x1, y0, y1] = W.win; for(let x = x0; x <= x1; x++){ const y = yv(m, b, x); if(y >= y0 && y <= y1 && isInt(y / (W.snap ? W.snap[1] : W.yg))) S0.push([x, y]); } if(S0.length < 2) return null; const ans = [S0.find(p => p[0] === 0) || S0[0], S0.filter(p => p[0] !== 0).slice(-1)[0]];
  return PLOTQ(o, W, 2, P => { if(onLn(m, b, P)) return true; const [p, q] = P[0][0] <= P[1][0] ? P : [P[1], P[0]], bad = P.filter(r => !eqv(yv(m, b, r[0]), r[1])); if(p[0] === q[0]) return `Your line goes straight up. In this rule every ${X_} has only one ${Y_}.`; const M_ = (q[1] - p[1]) / (q[0] - p[0]), B_ = p[1] - M_ * p[0], s = eqSay({ m, b }, { m:r10(M_), b:r10(B_) }); return bad.length === 1 && !s ? `${pH(bad[0])} isn’t on it: when ${xe(bad[0][0])}, ${Y_} is ${nP(yv(m, b, bad[0][0]))}.` : `Your line is ${isInt(r6(M_ * 4)) && isInt(r6(B_ * 4)) ? eqP(r6(M_), r6(B_)) : "a different one"}. ${s}`; }, ans, Object.assign({ join:"line", ansDraw:(g, line, thr) => { const C = clipLine({ m:{ v:m }, c:{ v:b } }, W.win); return C ? line(C, PLN.green) : ""; } }, z || {}));
}
/* the choices are small graphs: L = [[{ m, b }, why not]…], the right one first */
const grOpts = (L, W, o) => L.map((z, i) => [{ svg:LP.small(z[0], W, Object.assign({ aria:"A graph" }, o)), name:`a line that crosses the y-axis at ${vs(z[0].b)} and goes ${z[0].m ? stW(z[0].m) : "level"} for each 1 across` }, z[1]]);
/* a story for a line, used in more than one paper */
/* what y is in a story, as words */
const YNM = T => { const y = T.y.replace(/ \(.*/, ""); return { water:"amount of water", savings:"amount of money", battery:"battery level" }[y] || y; }, YUN = T => T.d ? `${YNM(T)} in dollars` : T.u === "%" ? `${YNM(T)}, as a percentage` : `${YNM(T)} in ${T.u === "L" ? "litres" : "centimetres"}`;
const mny = v => isInt(v) ? vs(v) : v.toFixed(2); /* money: $4, and $0.50 */
const STY = [{ t:"A plant", s:(m, b) => `A plant is ${b} cm tall. It grows ${vs(m)} cm every week.`, x:"weeks", y:"height (cm)", st:"how tall it is to begin with", sp:"how much it grows each week", u:"cm" }, { t:"A taxi", s:(m, b) => `A taxi costs $${b} to get in, and $${mny(m)} for every kilometre.`, x:"kilometres", y:"cost ($)", st:"what it costs to get in", sp:"the cost of each kilometre", d:1 }, { t:"Saving", s:(m, b) => `${pick(PEOPLE)} has $${b}, and saves $${mny(m)} every week.`, x:"weeks", y:"savings ($)", st:"the money there is to begin with", sp:"how much is saved each week", d:1 }, { t:"A tank", s:(m, b) => `A tank has ${b} L in it. A tap adds ${vs(m)} L every minute.`, x:"minutes", y:"water (L)", st:"the water there is to begin with", sp:"how much is added each minute", u:"L" }, { t:"A gym", s:(m, b) => `A gym costs $${b} to join, and $${mny(m)} for every visit.`, x:"visits", y:"cost ($)", st:"what it costs to join", sp:"the cost of each visit", d:1 }];
const STD = [{ t:"A candle", s:(m, b) => `A candle is ${b} cm tall. It burns down ${vs(-m)} cm every hour.`, x:"hours", y:"height (cm)", st:"how tall it is to begin with", sp:"how much burns away each hour", u:"cm" }, { t:"A tank", s:(m, b) => `A tank has ${b} L in it, and loses ${vs(-m)} L every minute.`, x:"minutes", y:"water (L)", st:"the water there is to begin with", sp:"how much is lost each minute", u:"L" }, { t:"A phone", s:(m, b) => `A phone is at ${b}%. It loses ${vs(-m)}% every hour.`, x:"hours", y:"battery (%)", st:"how full it is to begin with", sp:"how much is used each hour", u:"%" }];
/* one of two makers, by chance */
const or2 = (f, g) => Object.assign(level => (half() ? f(level) || g(level) : g(level) || f(level)), { two:[f, g] });
/* the two numbers of an equation, in their places */
const eqF = (m, b) => [Fn(m, { al:"The number that multiplies x", w:"sm", neg:true }, [[b, "That is the start: how many there are in figure 0. It goes on its own."], [r6(m + b), "That is figure 1. How many are added each time?"]]), Fn(b, { al:"The number on its own", w:"sm", neg:true }, [[m, `That is the step. It multiplies ${LP.X}.`], [r6(m + b), "That is figure 1. The start is figure 0, one step back."]])];
const PRB = t => `<span class="prB">${t}</span>`;
