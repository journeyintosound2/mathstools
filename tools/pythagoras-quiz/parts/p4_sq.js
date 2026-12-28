/* =====================================================================
   WHAT THE FIVE PAPERS SHARE. A length is on an edge, in cm; an area is
   inside a shape, in cm². The first side is blue, the second orange, the
   third purple; what is missing is pink; an answer is green.
   ===================================================================== */
const KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"];
Object.assign(VIEW, { hb:"How Big Is the Square?", ss:"Squares on the Sides", ms:"The Missing Square", cr:"Is the Corner Right?", sc:"The Short Cut" });
const tQ = eng => (mq, o) => mqOf(eng, Object.assign({}, mq), Object.assign({ view:VIEW[eng] }, o)), hbQ = tQ("hb"), ssQ = tQ("ss"), msQ = tQ("ms"), crQ = tQ("cr"), scQ = (mq, o) => tQ("sc")(mq, Object.assign({ askB:"Show the picture", askW:"Stuck? See the right-angled triangle." }, o));
const sq2 = v => r6(v * v), rt_ = v => r6(Math.sqrt(v)), isRt = v => Math.abs(Math.sqrt(v) * 100 - Math.round(Math.sqrt(v) * 100)) < 1e-7, flr = v => Math.floor(Math.sqrt(v) + 1e-9), nP = v => vs(v, 4);
const A_ = v => `<span class="nb">${nP(v)} cm²</span>`, Lc = (v, u) => `<span class="nb">${nP(v)} ${u || "cm"}</span>`, x2 = t => `<span class="nw">${t}<sup>2</sup></span>`, RZ = `<span class="rz">√</span>`, rH = v => isRt(v) ? nP(rt_(v)) : RZ + RAD(nP(v)), rC = (v, u) => `<span class="nw">${rH(v)} ${u || "cm"}</span>`, rT = v => isRt(v) ? nP(rt_(v)) : "√" + nP(v), d1 = v => (Math.round(v * 10 + 1e-9) / 10).toFixed(1), dpT = (v, k) => rd(v, k).toFixed(k);
const eqL = (...L) => `<span class="wkL">${L.map(t => `<span class="nw">${t}</span>`).join("")}</span>`, it_ = t => `<i class="lv">${t}</i>`, xx = (s, op) => `<span class="nw">${nP(s)} × ${nP(s)} = ${nP(sq2(s))}</span>`;
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const COLW = ["blue", "orange", "purple"], KW = ["a", "b", "c"], TURN = [0, 25, -30, 90, 115, 150, 180, 205, -65], SWT = { r:0, fl:false }, turn = () => ({ r:pick(TURN), fl:half() }), nm1 = () => pick(PEOPLE), two2 = () => shuffle(PEOPLE).slice(0, 2);
const TRIADS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]], VTX = ["PQR", "XYZ", "KLM", "DEF", "RST", "ABC"];
/* whole sides whose third side isn't whole */
const PR = [[4, 5], [2, 3], [5, 6], [3, 7], [4, 7], [6, 7], [5, 8], [3, 5], [4, 6], [6, 5], [7, 4], [5, 7], [8, 5], [3, 6]], LG = [[7, 3], [6, 4], [9, 5], [8, 3], [9, 4], [8, 5], [10, 7], [7, 5], [6, 5], [10, 4]];

/* ---------- a triangle, turned as the tool turns it. z = { a, b (the two shorter sides, or any two), g (the angle between them, 90), r, fl, sl:[words on each side], al:[words in each square], u: which one is missing, L:"CAB" letters, W, H } ---------- */
const triV = z => { const D = Math.PI / 180, r = z.r || 0, g = z.g == null ? 90 : z.g, f = z.fl ? -1 : 1; return { C:[0, 0], A:[f * z.a * Math.cos(r * D), z.a * Math.sin(r * D)], B:[f * z.b * Math.cos((r + g) * D), z.b * Math.sin((r + g) * D)] }; }, EK = ["CA", "BC", "AB"];
function triP(z){
  const P = triV(z), k = i => z.u === i ? "u" : KW[i], ra = z.g == null || z.g === 90 ? "C" : null, L = z.L ? { C:z.L[0], A:z.L[1], B:z.L[2] } : null, aria = z.aria || (ra ? "A right-angled triangle" : "A triangle") + (z.al ? " with a square on each side" : "");
  if(z.al){ const sq = {}, side = {}; EK.forEach((e, i) => { if(z.al[i] !== false) sq[e] = { t:z.al[i], k:k(i) }; if(z.sl && z.sl[i]) side[e] = { t:z.sl[i], c:k(i) }; }); return PY.sqs({ P, ra, sq, side, W:z.W || 440, H:z.H || 330, fs:z.fs || 19, aria, out:z.out, far:z.far }); }
  const labs = {}; EK.forEach((e, i) => { if(z.sl && z.sl[i] != null) labs[e] = { t:z.sl[i], c:z.pl ? "k" : k(i), line:z.pl ? null : k(i), bold:!z.pl }; });
  return PY.tri({ P, ra:z.nora ? null : ra, labs, L, W:z.W || 420, H:z.H || 250, fs:z.fs || 20, aria, angs:z.angs });
}
const cmT = v => v == null ? null : v === "?" ? "?" : `${nP(v)} cm`, caT = v => v == null ? null : v === "?" ? "?" : `${nP(v)} cm²`, rcT = v => `${rT(v)} cm`;
/* the plain triangle for Medium and Spicy, and the squares for Sweet and Mild: A = [area, area], u: which one is missing */
const sidesP = (A, u, o) => { o = o || {}; const T = [A[0], A[1], r6(A[0] + A[1])]; return triP(Object.assign({ a:Math.sqrt(A[0]), b:Math.sqrt(A[1]), sl:T.map((v, i) => i === u ? o.v || "?" : rcT(v)), u, pl:0 }, o)); };
const areasP = (A, u, o) => { const T = [A[0], A[1], r6(A[0] + A[1])]; return triP(Object.assign({ a:Math.sqrt(A[0]), b:Math.sqrt(A[1]), al:T.map((v, i) => i === u ? "?" : caT(v)), u }, o || {})); };
/* the same turned triangle for the tool and the card */
const MQT = (q, t) => Object.assign({}, q, { r:t.r, fl:t.fl });

/* ---------- a side to tap ---------- */
const SBAR = [["#0f172a", "#0f172a"], ["#7c3aed", "#7c3aed"], ["#15803d", "#15803d"], ["#dc2626", "#dc2626"]];
function sidePk(z){
  const P0 = triV(z), W = z.W || 420, H = z.H || 260, V0 = [P0.C, P0.A, P0.B], xs = V0.map(p => p[0]), ys = V0.map(p => p[1]), pad = 34, s = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs)), (H - 2 * pad) / (Math.max(...ys) - Math.min(...ys))), ox = W / 2 - (Math.max(...xs) + Math.min(...xs)) / 2 * s, oy = H / 2 + (Math.max(...ys) + Math.min(...ys)) / 2 * s, T = p => [ox + p[0] * s, oy - p[1] * s], [C, A, B] = V0.map(T), E = [[C, A, B], [C, B, A], [A, B, C]], NM = ["the first side", "the second side", "the third side"];
  const right = z.g == null || z.g === 90, bg = `<polygon points="${[C, A, B].map(p => p.map(f1n).join(",")).join(" ")}" fill="#f8fafc"/>${right ? PY.raMark(C, A, B, 19) : ""}`;
  const L = z.L ? [C, A, B].map((p, i) => { const c = [(C[0] + A[0] + B[0]) / 3, (C[1] + A[1] + B[1]) / 3], d = Math.hypot(p[0] - c[0], p[1] - c[1]); return PY.tx(p[0] + (p[0] - c[0]) / d * 19, p[1] + (p[1] - c[1]) / d * 19, z.L[i], 20, "#64748b", { it:true }); }).join("") : "";
  return { W, H, bg:bg + L, C:E.map(([p, q], i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / d * 2.4, (q[0] - p[0]) / d * 2.4], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return { x:m[0] - 1, y:m[1] - 1, w:2, h:2, al:NM[i], K:SBAR, d:`M${f1n(p[0] + n[0])} ${f1n(p[1] + n[1])}L${f1n(q[0] + n[0])} ${f1n(q[1] + n[1])}L${f1n(q[0] - n[0])} ${f1n(q[1] - n[1])}L${f1n(p[0] - n[0])} ${f1n(p[1] - n[1])}Z`, hit:(x, y) => { const t = ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / d / d; if(t < .06 || t > .94) return false; return Math.hypot(x - p[0] - t * (q[0] - p[0]), y - p[1] - t * (q[1] - p[1])) < 17; } }; }), top:() => "" };
}
/* ---------- dots to tap: a square is made of its four corners ---------- */
function dotPk(nx, ny, o){
  o = o || {}; const u = o.u || 46, pad = 20, W = nx * u + 2 * pad, H = ny * u + 2 * pad, C = [], XY = []; for(let j = ny; j >= 0; j--) for(let i = 0; i <= nx; i++){ XY.push([i, j]); C.push({ x:pad + i * u - 13, y:H - pad - j * u - 13, w:26, h:26, al:`the dot ${i} across and ${j} up`, K:[["#64748b", "#64748b"], ["#1d4ed8", "#1d4ed8"], ["#15803d", "#15803d"], ["#dc2626", "#dc2626"]] }); }
  C.forEach(c => { const x = c.x + 13, y = c.y + 13; c.d = `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z`; c.hit = (px, py) => Math.hypot(px - x, py - y) < u * .46; });
  let bg = ""; if(o.cells) for(let i = 0; i <= Math.max(nx, ny); i++){ if(i <= nx) bg += `<path d="M${pad + i * u} ${pad}V${H - pad}" stroke="#e2e8f0" stroke-width="1.2"/>`; if(i <= ny) bg += `<path d="M${pad} ${pad + i * u}H${W - pad}" stroke="#e2e8f0" stroke-width="1.2"/>`; }
  bg += `<path d="M${pad} ${H - 5}h${u}m-6 -3.500l6 3.500l-6 3.500" stroke="#64748b" stroke-width="1.600" fill="none"/>` + txG(pad + u + 8, H - 1, "1 cm", 13, "#475569", "start", "ui");
  return { W, H:H + 2, XY, bg, C, top:() => "", over:(on, st) => { if(on.length < 2) return ""; const P = ordP(on.map(i => XY[i])).map(p => `${pad + p[0] * u},${H - pad - p[1] * u}`).join(" "), K = [["#2563eb", "rgba(37,99,235,.16)"], ["#15803d", "rgba(34,197,94,.18)"], ["#dc2626", "rgba(220,38,38,.12)"]][st - 1]; return `<polygon points="${P}" fill="${on.length > 2 ? K[1] : "none"}" stroke="${K[0]}" stroke-width="3" stroke-linejoin="round"/>`; } };
}
/* corners in order round the middle · what four corners make: { ok, A } */
function ordP(P){ const c = [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length]; return P.slice().sort((p, q) => Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(q[1] - c[1], q[0] - c[0])); }
function quadOf(P){ const O = ordP(P), E = O.map((p, i) => { const q = O[(i + 1) % 4]; return [q[0] - p[0], q[1] - p[1]]; }), L = E.map(e => e[0] * e[0] + e[1] * e[1]), D = E.map((e, i) => e[0] * E[(i + 1) % 4][0] + e[1] * E[(i + 1) % 4][1]); return { eq:L.every(v => v === L[0]), ra:D.every(v => v === 0), A:L[0], ok:L.every(v => v === L[0]) && D.every(v => v === 0), up:E[0][0] === 0 || E[0][1] === 0 }; }
/* across and up for an area on dots, both more than 0 for a tilted one */
const waysOf = A => { const o = []; for(let a = 1; a * a <= A; a++) for(let b = 0; b <= a; b++) if(a * a + b * b === A) o.push([a, b]); return o; };
/* four dots for a square of area T. tilt: it has to be tilted */
function dotsQ(o, T, nx, ny, w, z){
  z = z || {}; const G = dotPk(nx, ny, { cells:z.cells, u:z.u }), [a, b] = w, x0 = Math.floor((nx - (a + b)) / 2) + b, y0 = Math.floor((ny - (a + b)) / 2), S = PY.sqPts({ p:[x0, y0], v:[a, b] }), at = p => G.XY.findIndex(q => q[0] === p[0] && q[1] === p[1]), sol = S.map(at);
  return PKQ(o, { G, sol, what:["dot", "dots"], how:"Tap four dots: the corners of your square.", big:z.big || 1.05, uniq:false, max:4, none:"Tap four dots first: the corners of your square.", chk:on => {
    if(on.length !== 4) return { invalid:on.length < 4 ? `A square has four corners. Tap ${wordN(4 - on.length)} more.` : "A square has only four corners. Tap a dot again to take it back." };
    const q = quadOf(on.map(i => G.XY[i])); if(!q.ok) return { nudge:q.eq ? "The sides are equal, but the corners aren’t right angles. Try again." : "That isn’t a square yet. All four sides have to be the same length, with right angles at the corners." };
    if(q.A !== T) return `Your square is ${A_(q.A)}.`; if(z.tilt && q.up) return { nudge:"The area is right. This time, make one that is tilted." }; return true; } });
}
/* ---------- a root on a card or on a line ---------- */
const rCard = n => ({ k:"r", t:nP(n), A:n, q:{ n:Math.round(Math.sqrt(n) * 1e7), d:1e7, v:Math.sqrt(n) } }), nCard = v => DN(String(v));
/* ---------- exact: the number under the root sign · and about how much, to dp places ---------- */
const rootQ = (o, n, slips, z) => { z = z || {}; const f = Fn(n, { al:"The number under the root sign", w:"sm" }, slips); return NUMQ(o, z.dp == null ? [f] : [f, Fn(rd(Math.sqrt(n), z.dp), { al:"As a decimal", w:"sm", dp:z.dp }, z.sl)], `<span class="ansW">${z.lab || "Exactly:"}</span> ${RAD("@0@")}<span class="unitS">${z.u || "cm"}</span>${z.dp == null ? "" : `<span class="ansW mid">${z.lab2 || "About:"}</span> @1@<span class="unitS">${z.u || "cm"}</span>`}`); };
const areaF = (v, L, o) => Fn(v, Object.assign({ unit:"cm²", al:"The area in square centimetres" }, o || {}), L), sideF = (v, L, o) => Fn(v, Object.assign({ unit:"cm", al:"The length in centimetres" }, o || {}), L);
/* a line of somebody's working, on a card to tap */
const supS = t => String(t).replace(/(^|[^a-z])x(?![a-z])/g, '$1<tspan font-style="italic">x</tspan>').split(/\^2/).map((p, i, A) => i < A.length - 1 ? `${p}<tspan dy="-.42em" font-size=".66em">2</tspan><tspan dy=".28em">\u200a</tspan>` : p).join("");
const linePk = (T, o) => { const w = (o && o.w) || 400, h = 46, g = 8, n = T.length; return { W:w + 52, H:n * (h + g) - g + 12, bg:T.map((t, i) => txG(20, 6 + i * (h + g) + h / 2 + 6, i + 1, 17, "#64748b", "middle", "ui")).join(""), C:T.map((t, i) => ({ x:40, y:6 + i * (h + g), w, h, r:10, al:`line ${i + 1}: ${t.replace(/\^2/g, " squared")}` })), top:i => txG(58, 6 + i * (h + g) + h / 2 + 7, supS(T[i]), 21, "#0f172a", "start") }; };
/* the board is a triangle's strips: two areas end to end, or one laid on the other */
const sumH = (hy, S, A, B) => hy ? `<span class="nw">${nP(A)} + ${nP(B)} = ${nP(S)}</span>` : `<span class="nw">${nP(S)} ${MINUS} ${nP(A)} = ${nP(B)}</span>`;
/* boxes standing on the squares themselves: fields for some of the three squares, words in the others */
function onSqQ(o, z, F3){
  const out = {}, svg = triP(Object.assign({ W:460, H:360, far:true }, z, { al:F3.map((f, i) => f ? "" : z.al[i]), out })), at = [], F_ = []; F3.forEach((f, i) => { if(f){ at.push(out.at[EK[i]]); F_.push(f); } });
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""), it = OVQ(o, F_, { W:460, H:z.H || 360, s:inner, aria:"A right-angled triangle with a square on each side. Type the areas in the squares." }, at); it.pic = ""; it.same = false; return it;
}

/* =====================================================================
   THE CUT-AND-MOVE PUZZLE goes first, then the question about it. Drag
   the pieces (or Tab and Enter) into the square on the hypotenuse.
   ===================================================================== */
const withPuz = (it, a, b, q, labels) => { it.puz = { a, b, off:upTo(5).map(() => [0, 0]), placed:upTo(5).map(() => false), done:false, helped:false, msg:null }; it.qPuz = q; it.puzLabels = labels; it.puzG = PY.puzGeo(a, b, 460, 350); return it; };
const puzOpen = it => !!(it.puz && !it.puz.done && !it.settled), puzO = it => ({ labels:it.puzLabels, aria:"The squares on the sides of a right-angled triangle. Drag the pieces into the purple square." });
const puzIn = it => `<div class="puzIn">${PY.puzSVG(it.puzG, it.puz, puzO(it))}</div>`, puzEnd = it => `<div class="qPic puzDone">${PY.puzSVG(it.puzG, null, Object.assign(puzO(it), { key:true }))}</div>`, puzN = it => `<b>${it.puz.placed.filter(Boolean).length}</b> of 5 in place`;
const puzCard = it => `<div class="qBody puzzle"><div class="qText">${it.qPuz}</div>${puzIn(it)}<div class="puzBar"><span class="puzCount">${puzN(it)}</span><button class="puzHelp" type="button" id="puzHelp">Show me</button></div><div class="fb" id="fb" aria-live="polite"></div></div>`;
function puzFinish(it){ const P = it.puz; P.done = true; P.msg = null; if(!P.helped && !P.keyed) confetti(.45); paint(); setPrompt(P.helped ? "The pieces fill the purple square. Now the question." : "<b>It fits!</b> No gaps, and nothing left over. Now the question.", P.helped ? "hint" : "good"); focusAnswer(); }
function puzRedraw(){ const it = cur(), box = $("qCard").querySelector(".puzIn"); if(!box) return; box.outerHTML = puzIn(it); $("qCard").querySelector(".puzCount").innerHTML = puzN(it); bindPuz(); }
function puzPlace(i, force){
  const it = cur(), P = it.puz, G = it.puzG, T = G.pieces[i].T, o = P.off[i];
  if(force || Math.hypot(o[0] - T[0], o[1] - T[1]) <= G.tol){ P.off[i] = T.slice(); P.placed[i] = true; if(force) P.keyed = true; P.msg = null; }
  else P.msg = G.pieces.some((pc, j) => j !== i && Math.hypot(o[0] - (pc.T[0] + pc.pts[0][0] - G.pieces[i].pts[0][0]), o[1] - (pc.T[1] + pc.pts[0][1] - G.pieces[i].pts[0][1])) < G.tol * 2) ? "That place is for another piece. Try a different corner: the pieces slide, and never turn." : null;
  if(P.placed.every(Boolean)) return puzFinish(it); puzRedraw(); setPrompt(P.msg || "", P.msg ? "hint" : "");
}
function bindPuz(){
  const it = cur(), P = it.puz, svg = $("qCard").querySelector(".puzIn svg"), G = it.puzG; if(!svg) return; let D = null;
  const at = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x:0, y:0 }; };
  const lim = (i, o) => { const Z = G.pieces[i].pts, c = [Z.reduce((a, p) => a + p[0], 0) / Z.length, Z.reduce((a, p) => a + p[1], 0) / Z.length]; return [clamp(c[0] + o[0], 4, G.W - 4) - c[0], clamp(c[1] + o[1], 4, G.H - 4) - c[1]]; };
  svg.querySelectorAll(".pzP:not(.placed)").forEach(g => {
    const i = +g.dataset.i, put = () => g.setAttribute("transform", `translate(${f1n(P.off[i][0])} ${f1n(P.off[i][1])})`);
    g.addEventListener("pointerdown", e => { e.preventDefault(); const p = at(e); D = { i, x:p.x, y:p.y, o:P.off[i].slice() }; try{ g.setPointerCapture(e.pointerId); } catch(z){} g.classList.add("drag"); });
    g.addEventListener("pointermove", e => { if(!D || D.i !== i) return; const p = at(e); P.off[i] = lim(i, [D.o[0] + p.x - D.x, D.o[1] + p.y - D.y]); put(); });
    const up = () => { if(!D || D.i !== i) return; D = null; g.classList.remove("drag"); puzPlace(i); }; g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
    g.addEventListener("keydown", e => { const mv = { ArrowLeft:[-6, 0], ArrowRight:[6, 0], ArrowUp:[0, -6], ArrowDown:[0, 6] }[e.key]; if(mv){ e.preventDefault(); P.off[i] = lim(i, [P.off[i][0] + mv[0], P.off[i][1] + mv[1]]); put(); } else if(e.key === "Enter" || e.key === " "){ e.preventDefault(); puzPlace(i, true); const n = $("qCard").querySelector(".pzP:not(.placed)"); if(n) n.focus({ preventScroll:true }); } });
  });
  $("puzHelp").onclick = () => {
    if(P.done || P.anim) return; P.helped = true; P.anim = true; const from = P.off.map(o => o.slice()), t0 = performance.now(), dur = reduceMotion ? 0 : 1200;
    (function step(now){ const k = dur ? clamp((now - t0) / dur, 0, 1) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; G.pieces.forEach((pc, i) => { if(!P.placed[i]) P.off[i] = [0, 1].map(j => from[i][j] + (pc.T[j] - from[i][j]) * e); }); const box = $("qCard").querySelector(".puzIn"); if(box && cur() === it) box.querySelectorAll(".pzP").forEach(g => { const o = P.off[+g.dataset.i]; g.setAttribute("transform", `translate(${f1n(o[0])} ${f1n(o[1])})`); }); if(k < 1 && cur() === it) return requestAnimationFrame(step); P.anim = false; P.placed = P.placed.map(() => true); if(cur() === it) puzFinish(it); else P.done = true; })(t0);
  };
}
