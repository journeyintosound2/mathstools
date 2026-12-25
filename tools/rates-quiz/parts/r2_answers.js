/* =====================================================================
   TWO MORE KINDS OF ANSWER
     ord    sentences to put in order: tap what happens in part A, then
            what happens in part B, and so on
     (pad)  a graph to draw from words: drag where it starts and where each
            part ends, then drag the middle of a part to bend it
   ===================================================================== */
/* L: one for each part of the graph, in order: { h the sentence, k:[d, t] or null for not moving }. more: sentences that are left over */
const LETR = "ABCDEFGH";
/* never in the right order to begin with */
const mixUp = L => { for(let t = 0; t < 30; t++){ const S = shuffle(L), P = S.filter(z => z.i >= 0); if(P.filter((z, j) => z.i === j).length < Math.min(2, P.length - 1) && S[0].i !== 0) return S; } return shuffle(L); };
const ORDQ = (o, L, more, spec) => itemOf(o, stepOf(o.cat, "ord", Object.assign({ n:L.length, list:mixUp(L.map((z, i) => Object.assign({ i }, z)).concat((more || []).map(z => Object.assign({ i:-1 }, z)))), at:{}, why:o.why, miss:() => "" }, spec || {})));
/* at: the letter each sentence has now. The next letter is the first one that is free */
const freeR = s => { const U = Object.values(s.at); for(let i = 0; i < s.n; i++) if(!U.includes(i)) return i; return -1; };
const ordMsg = s => { const f = freeR(s), x = s.list.length - s.n; return f < 0 ? x ? "One sentence is left over. Tap one again to take its letter away." : "Tap one again to take its letter away." : `Tap what happens in part <b>${LETR[f]}</b>.`; };
function ordHTML(it, s){
  const lock = isDone(s);
  return `<div class="ordQ${lock ? " done" : ""}">${s.list.map((z, j) => { const a = s.at[j], on = a != null, m = s.marks && s.marks[j] != null ? s.marks[j] ? " right" : " wrong" : "", L = lock && !s.last ? z.i >= 0 ? LETR[z.i] : "" : on ? LETR[a] : "", ok = lock && z.i >= 0 && !s.last ? " right" : "";
    return `<button type="button" class="ordB${on ? " on" : ""}${lock ? ok || m : m}" data-ord="${j}" aria-pressed="${on}"${lock ? " disabled" : ""} aria-label="${esc((L ? `Part ${L}. ` : "") + plainT(z.h))}"><span class="ordK">${L || "&nbsp;"}</span><span class="ordW">${NB(z.h)}</span></button>`; }).join("")}</div>` + (lock ? "" : `<div class="plotF ordF"><span id="ordM" aria-live="polite">${ordMsg(s)}</span><button type="button" class="plotX" id="ordX"${Object.keys(s.at).length ? "" : " disabled"}>Clear</button></div>`);
}
function bindOrd(s){
  const card = $("qCard"), B = () => card.querySelectorAll("[data-ord]");
  const re = () => { B().forEach(b => { const j = +b.dataset.ord, a = s.at[j], on = a != null; b.classList.toggle("on", on); b.classList.remove("right", "wrong"); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? `Part ${LETR[a]}. ` : "") + plainT(s.list[j].h)); b.querySelector(".ordK").innerHTML = on ? LETR[a] : "&nbsp;"; }); $("ordM").innerHTML = ordMsg(s); $("ordX").disabled = !Object.keys(s.at).length; s.marks = null; };
  B().forEach(b => b.addEventListener("click", () => { const j = b.dataset.ord; if(s.at[j] != null) delete s.at[j]; else { const f = freeR(s); if(f < 0) return; s.at[j] = f; } re(); }));
  $("ordX").addEventListener("click", () => { s.at = {}; re(); });
}
function markOrd(it, s){
  const f = freeR(s); if(f >= 0) return { invalid:Object.keys(s.at).length ? `Part ${LETR[f]} has no sentence yet.` : "Tap the sentences in the order they happen." };
  /* two sentences that say the same thing about their parts can change places */
  const P = Array.from({ length:s.n }, (_, i) => s.list.find(z => z.i === i)), same = (a, b) => a.h === b.h, ok = j => { const z = s.list[j], a = s.at[j]; return a == null ? null : z.i === a || same(z, P[a]); };
  const marks = s.list.map((z, j) => ok(j)), all = marks.every(m => m !== false); if(all) return { ok:true, marks };
  const bad = s.list.map((z, j) => j).filter(j => marks[j] === false).sort((a, b) => s.at[a] - s.at[b]), j = bad[0], a = s.at[j];
  return { ok:false, marks, fix:`Look at part ${LETR[a]} again. ${s.miss(a, s.list[j])} ${s.why()}` };
}

/* ---------- a graph to draw ----------
   D: { X, ts:[0, …, X] where the parts begin and end, k:[[d, t], …] what the words say about each part, y0:[a, b, words] where it may start,
        en:[a, b, words] where it has to end (only if the words say so), fix:true (the ends are given, only the bends are asked for), ans:{ y, L }, st:{ y, L } or null,
        steps:true (the steps show while you draw), n steps in a part, xt, yt, it, pn names of the parts, f0:{ a graph that is there already }, one:i only this part can be moved, xn numbers along the axis } */
const CVS = .05, bendL = f => { const L = 2 * Math.log(1 / clamp(f, .1, .9) - 1); return Math.abs(L) < .55 ? 0 : Math.round(L * 100) / 100; }, midF = L => 1 / (Math.exp(L / 2) + 1);
const partF = (D, st, i) => { const a = D.ts[i], b = D.ts[i + 1], g = EXR(st.y[i], st.y[i + 1], st.L[i]); return x => g(clamp((x - a) / (b - a), 0, 1)); };
const cvF = (D, st) => x => { let i = D.ts.findIndex((t, j) => j && x <= t + 1e-9) - 1; if(i < 0) i = D.k.length - 1; return partF(D, st, i)(x); };
const PARTW = n => n === 2 ? ["first", "second"] : n === 3 ? ["first", "middle", "last"] : ["first", "second", "third", "last"], STW = { 1:"its steps get bigger", "-1":"its steps get smaller", 0:"its steps stay the same" };
/* what the words say about one part: "goes up, and its steps get smaller" */
const sayK = ([d, t]) => d === 0 ? "stays flat" : `goes ${upR(d)}, and ${STW[t]}`, steepAt = ([d, t]) => t > 0 ? "steepest at the end" : t < 0 ? "steepest at the start" : "a straight line";
/* look at a drawing: what is wrong with it (the first two things), or a nudge when it isn't clear yet */
function judgeCv(D, st){
  const out = [], n = D.k.length, pw = i => n > 1 ? `the ${PARTW(n)[i]} part` : "", nud = []; const put = t => out.push(t);
  if(D.y0 && !D.fix && (D.one == null || D.one === 0)){ const v = st.y[0]; if(v < D.y0[0] - .026 || v > D.y0[1] + .026) put(`It should start ${D.y0[2]}.`); }
  D.k.forEach(([d, t], i) => {
    if(D.one != null && D.one !== i) return; const a = st.y[i], b = st.y[i + 1], L = st.L[i], df = b - a, dd = Math.abs(df) < .026 ? 0 : Math.sign(df), Yr = n > 1 ? `In ${pw(i)}, yours` : "Yours", wd = n > 1 ? "The words say that it" : `But ${D.it}`;
    if(d === 0){ if(dd === 0) return; if(Math.abs(df) < .076) nud.push(`${n > 1 ? cap(pw(i)) + " is" : "It is"} nearly flat. Make it level.`); else put(`${Yr} goes ${upR(dd)}. The words say that it stays the same, so it should be flat.`); return; }
    if(dd === 0){ put(`${Yr} is flat. ${wd} goes ${upR(d)}.`); return; } if(dd !== d){ put(`${Yr} goes ${upR(dd)}. ${wd} goes ${upR(d)}.`); return; }
    const tt = Math.sign(L);
    if(tt !== t){ if(t === 0 && Math.abs(L) < .9) nud.push(`${n > 1 ? cap(pw(i)) + " is" : "It is"} nearly straight. Make it straight.`); else put(tt === 0 ? `${Yr} is straight, so every step is the same. It should bend: ${STW[t]}.` : t === 0 ? `${Yr} bends. Its steps stay the same, so it should be straight.` : `${Yr} bends the other way: it is ${steepAt([d, tt])}. It should be ${steepAt([d, t])}, because ${STW[t]}.`); return; }
    if(Math.abs(df) < .176) nud.push(`${n > 1 ? cap(pw(i)) + " goes" : "It goes"} the right way. Make it go further ${upR(d)}, so that the graph is clear.`); else if(t !== 0 && Math.abs(L) < 1) nud.push(`${n > 1 ? cap(pw(i)) + " bends" : "It bends"} the right way. Bend it a little more, so that it is clear.`);
  });
  if(D.en && !D.fix && (D.one == null || D.one === n - 1)){ const v = st.y[n]; if(v < D.en[0] - .026 || v > D.en[1] + .026) put(D.en[2]); }
  return out.length ? out.slice(0, 2).join(" ") : nud.length ? { nudge:nud[0] } : true;
}
/* the steps of a drawing, standing on the axis */
const cvSteps = (D, st, c, only) => ({ raw:g => { let h = ""; const n = D.n || (D.k.length > 1 ? 4 : 6); D.k.forEach((_, i) => { if(only != null && only !== i) return; const a = D.ts[i], b = D.ts[i + 1], f = partF(D, st, i), w = (g.X(b) - g.X(a)) / n, bw = clamp(w * .34, 5, 22); for(let j = 0; j < n; j++){ const x1 = a + (b - a) * (j + 1) / n, v = Math.abs(f(x1) - f(a + (b - a) * j / n)); if(v < .004) continue; const y1 = g.Y(v), y0 = g.Y(0); h += `<rect x="${f1q(g.X(x1) - bw - 2)}" y="${f1q(y1)}" width="${f1q(bw)}" height="${f1q(Math.max(1, y0 - y1))}" rx="2" fill="#fed7aa" fill-opacity=".8" stroke="${c || ORA}" stroke-width="1.4"/>`; } }); return h; } });
const cvLine = (D, st, g, c, o) => { o = o || {}; let h = ""; D.k.forEach((_, i) => { if(o.only != null && o.only !== i) return; const a = D.ts[i], b = D.ts[i + 1], f = partF(D, st, i), P = Array.from({ length:41 }, (_, j) => { const x = a + (b - a) * j / 40; return `${f1q(g.X(x))},${f1q(g.Y(f(x)))}`; }); h += `<polyline points="${P.join(" ")}" fill="none" stroke="${c}" stroke-width="${o.sw || 3.6}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`; }); return h; };
/* the empty axes of a drawing: squares to judge heights with, a dotted line where one part ends */
const cvPlane = D => Object.assign({ win:[0, D.X, 0, 1], xg:D.X / 6, yg:.2, sq:66, sqy:46, fs:13, xt:D.xt || "Time", yt:D.yt, xf:() => "", yf:() => "", aria:`Axes to draw on: ${plainT(D.yt)} up the side, ${plainT(D.xt || "time").toLowerCase()} along the bottom` }, D.pl || {});
const cvEdges = D => ({ raw:g => D.ts.slice(1, -1).map(t => `<path d="M${f1q(g.X(t))} ${f1q(g.Y(0))}V${f1q(g.Y(1))}" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="2 5" fill="none"/>`).join("") });
/* a finished drawing, as a picture */
const cvPic = (D, st, o) => { o = o || {}; return gridF(Object.assign(cvPlane(D), o.pl || {}), [cvEdges(D)].concat(o.steps ? [cvSteps(D, st)] : [], [{ raw:g => cvLine(D, st, g, o.c || TEA) }, { dots:D.ts.map((t, i) => [t, st.y[i]]), c:o.c || TEA, r:4.2 }], o.more || [])); };
/* a small picture that belongs to the words of the question */
const withP = (it, svg) => { it.q += `<span class="qSm">${svg}</span>`; return it; };
function CURVQ(o, D){
  const n = D.k.length, st = D.st || { y:D.ts.map(() => .5), L:D.k.map(() => 0) }, hs = [], mine = i => D.one == null || i === D.one || i === D.one + 1, wd = i => i === 0 ? "Where it starts" : i === n ? "Where it ends" : `Where the ${PARTW(n)[i - 1]} part ends`;
  if(!D.fix) D.ts.forEach((t, i) => { if(D.one != null && !(i === D.one + 1)) return; hs.push({ name:wd(i), at:s => [t, s.y[i]], put:(s, x, y) => { s.y[i] = snapQ(y, CVS, 0, 1); return s; }, dir:"y", c:i === 0 ? BLUR : TEA, step:[1, CVS], say:s => `${Math.round(s.y[i] * 100)}% of the way up` }); });
  D.k.forEach((_, i) => { if(D.one != null && D.one !== i) return; const a = D.ts[i], b = D.ts[i + 1], m = (a + b) / 2; hs.push({ name:n > 1 ? `The bend of the ${PARTW(n)[i]} part` : "The bend", at:s => [m, partF(D, s, i)(m)], put:(s, x, y) => { const d = s.y[i + 1] - s.y[i]; if(Math.abs(d) < .026) return null; s.L[i] = bendL((y - s.y[i]) / d); return s; }, dir:"y", c:PURR, step:[1, .04], show:s => Math.abs(s.y[i + 1] - s.y[i]) >= .026, say:s => s.L[i] === 0 ? "straight" : s.L[i] > 0 ? "flatter at first, then steeper" : "steeper at first, then flatter" }); });
  const line = (s, g, how) => how === "ans" ? `${cvSteps(D, s, GRNR, D.one).raw(g)}${cvLine(D, s, g, GRNR, { only:D.one })}` : `${D.steps && how !== "bad" || how === "ok" ? cvSteps(D, s, null, D.one).raw(g) : ""}${cvLine(D, s, g, how === "ok" ? GRNR : how === "bad" ? "#64748b" : TEA, { only:D.one, dash:how === "bad" ? "7 6" : null })}`;
  const lay = [cvEdges(D)]; if(D.one != null) lay.push({ raw:g => D.k.map((_, i) => i === D.one ? "" : cvLine(D, D.ans, g, INKR, { only:i })).join("") });
  const tell = s => { const flat = D.k.every((_, i) => D.one != null && D.one !== i || Math.abs(s.y[i + 1] - s.y[i]) < .026), bent = s.L.some((v, i) => (D.one == null || D.one === i) && v); return D.fix ? "Drag the purple dot to bend it, or leave it straight." : flat ? D.one != null ? "Drag the end of this part up or down." : n > 1 ? "Drag the dots: the start, and the end of each part." : "Drag each end up or down." : bent ? D.one != null ? "Check the way it goes, and where it is steepest." : "Check the start, the way it goes, and where it is steepest." : `Drag ${n > 1 && D.one == null ? "a purple dot to bend that part" : "the purple dot to bend it"}, or leave it straight.`; };
  const it = PADQ(o, { plane:cvPlane(D), lay, st, hs, draw:(s, g, how) => line(s, g, how), chk:null, ans:D.ans, tell }), S0 = it.steps[0], w = S0.why; it.cv = D;
  /* what is wrong with it says enough: the whole explanation comes when it is right, or skipped */
  S0.chk = s => { const r = judgeCv(D, s); S0.off = typeof r === "string"; return r; }; S0.why = () => S0.off && !S0.skipped ? "" : w(); return it;
}
