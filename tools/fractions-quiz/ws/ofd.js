  /* =====================================================================
     OPERATING WITH MIXED NUMBERS, FRACTIONS AND DECIMALS (ws/ofd.js): the
     sections, their questions, and the page of pieces to cut out.
     ===================================================================== */
  const P_ = r => Math.round(r), ptS = (n, L) => `${n} ${partN(L, n)}`;
  /* ---------- A: add mixed numbers ---------- */
  function wAdd(level, i, o, used){
    const li = li_(level); if(li >= 2) return quizQ(used, [mnAdd], level, "A");
    if(li === 1 && i % 3 === 2) return quizQ(used, [mnOver], level, "A");
    const mq = uq(used, () => mxLev(3, level, q => q.kind === "madd" && frcQ(qOf(q.a)).n && frcQ(qOf(q.b)).n && (li || mnVals(q).pa + mnVals(q).pb <= mnVals(q).L)), y => "A" + y.a + "+" + y.b), z = mnVals(mq), { a, b, L, v, wa, wb } = z, pa = P_(z.pa), pb = P_(z.pb), s = pa + pb, dif = a.d !== b.d;
    return drawnQ("ad" + mq.a + mq.b, { ask:`${j3(vH(a), "+", vH(b))}`, steps:(L0, key) => SENP(`${WD0("Wholes:")} ${wa} + ${wb} = ${BXK(wa + wb, key, "s")}`) + SENP(`${WD0(dif ? `Parts, in ${partsW(L)}:` : "Parts:")} ${dif ? `${FB1(pa, L, "n", key)} + ${FB1(pb, L, "n", key)}` : `${fH(pa, L)} + ${fH(pb, L)}`} = ${FB1(s, L, "n", key)}${li && s > L ? ` = ${MBX(key, rat(s, L))}` : ""}`) + ANS("Altogether:", vH(v), key), why:s === L ? `${fH(L, L)} is another whole.` : s > L ? `${fH(s, L)} is 1 whole and ${pN(s - L, L)} more.` : "The parts are the same size, so count them." });
  }
  /* ---------- B: take a fraction from a whole number ---------- */
  function wholesS(w, d, left){ const W = 440, gp = 9, uw = (W - gp * (w - 1) - 4) / w, h = 46; let s = ""; for(let k = 0; k < w; k++){ const x = 2 + k * (uw + gp), last = k === w - 1; s += barG(x, 6, uw, h, last ? { n:left == null ? d : left, d, f:left == null ? COLF.aF : COLF.okF } : { n:1, d:1, f:left == null ? COLF.aF : COLF.okF }); } return svgQ(W, h + 12, s, "barsP", `${w} whole bars. The last one is cut into ${d} parts`); }
  function wWhole(level, i, o, used){
    const li = li_(level); if(li >= 2) return quizQ(used, [mnWhole], level, "B"); if(li === 1 && i % 3 === 2) return quizQ(used, [mnCut], level, "B");
    const { w, n, d, k } = uq(used, () => { const [n, d] = frR(3, li ? 8 : 6), w = rnd(li ? 3 : 1, li ? 5 : 3); return { n, d, w, k:li ? rnd(0, 1) : 0 }; }, y => "B" + [y.w, y.n, y.d]), b = rat(k * d + n, d), v = rSub(Rq(w), b);
    return drawnQ("wh" + [w, n, d, k], { ask:`${j3(w, MINUS, vH(b))}`, fig:() => picS(wholesS(w, d)), steps:(L, key) => (L === 0 ? SENP(`${WD0("Cross out what you take away.")}`) : "") + (w > 1 ? SENP(`${WD0("Cut one whole up:")} ${w} = <span class="nwf mxB">${w - 1}${FB1(d, d, "n", key)}</span>`) : SENP(`${WD0("Cut the whole up:")} 1 = ${FB1(d, d, "n", key)}`)) + ANS("What is left:", vH(v), key), why:`${k ? `Take away 1 whole and ${pN(n, d)}. ` : ""}${ptS(d, d)} take away ${n} leaves ${d - n}. Check: ${j3(vH(v), "+", vH(b))} = ${w}.` });
  }
  /* ---------- C: take a mixed number away ---------- */
  function wSub(level, i, o, used){
    const li = li_(level); if(li >= 2) return quizQ(used, i % 2 ? [mnSub] : [mnEnough, mnSub], level, "C");
    let tr = 0; const mq = uq(used, () => { tr++; return mxLev(3, level, q => q.kind === "msub" && frcQ(qOf(q.b)).n && frcQ(qOf(q.a)).n && q.f !== "miss" && (!li || tr > 200 || (mnVals(q).pb > mnVals(q).pa + .01) === (i % 2 === 0))); }, y => "C" + y.a + "-" + y.b), z = mnVals(mq), { a, b, L, v, wa, wb } = z, pa = P_(z.pa), pb = P_(z.pb), cut = pb > pa, dif = a.d !== b.d;
    return drawnQ("sb" + mq.a + mq.b, { ask:`${j3(vH(a), MINUS, vH(b))}`, steps:(L0, key) => (dif ? SENP(`${WD0(`In ${partsW(L)}:`)} ${vH(frcQ(a))} = ${FB1(pa, L, "n", key)} ${WD0("and")} ${vH(frcQ(b))} = ${FB1(pb, L, "n", key)}`) : "") + (li ? RING(`Is ${fH(pa, L)} enough to take ${fH(pb, L)} from?`, ["Yes", "No"], cut ? 1 : 0, key) + (cut ? SENP(`${WD0("So cut one whole up:")} ${wH(wa, pa, L)} = <span class="nwf mxB">${BXK(wa - 1, key, "n1")}${FB1(pa + L, L, "n", key)}</span>`) : "") : SENP(`${WD0("Wholes left:")} ${wa} ${MINUS} ${wb} = ${BXK(wa - wb, key, "s")}`) + SENP(`${WD0("Parts left:")} ${fH(pa, L)} ${MINUS} ${fH(pb, L)} = ${FB1(pa - pb, L, "n", key)}`)) + ANS("The answer:", vH(v), key), why:`Check: ${j3(vH(v), "+", vH(b))} = ${vH(a)}.` });
  }
  /* ---------- D, E, F: look first · an easier way · missing numbers ---------- */
  const wLook = (level, i, o, used) => quizQ(used, { sweet:[mnParts], mild:[mnWhich], medium:[mnAbout, mnParts], spicy:[mnAbout, mnWhich] }[level], level, "D");
  const wEasy = (level, i, o, used) => quizQ(used, { sweet:[mnHops], mild:[mnHops], medium:[mnEasy, mnHops], spicy:[mnComp, mnEasy] }[level], level, "E");
  const wMiss = (level, i, o, used) => quizQ(used, { sweet:[mnFill], mild:[mnMiss], medium:[mnPyr, mnMiss], spicy:[mnPyr, mnTri, mnThree] }[level], level, "F");
  /* ---------- G: more or less than you started with ---------- */
  const SZK = [["1/2", "3", "1/4", "5", "1 1/2", "0.5", "2"], ["2/3", "0.9", "1.1", "5/4", "0.25", "1 1/3", "3/4"], ["0.98", "7/8", "1.02", "9/8", "0.05", "1.6", "5/6"], ["99%", "101%", "0.999", "11/10", "1/9", "2 1/7", "0.01"]];
  function wSize(level, i, o, used){
    const li = li_(level), z = uq(used, () => { const s = li < 2 ? pick([12, 20, 24, 30, 40, 60]) : li === 2 ? pick([48, 72, 7.5, 150, 36]) : pick(["5/8", 0.4, 360, "3 1/2", 0.06]), K = shuffle(SZK[li]).slice(0, 5), R = K.map((k, j) => [j % 2 ? "d" : "x", k]); return { s, R:shuffle(R) }; }, y => "G" + y.s + y.R.join()), { s, R } = z, S = typeof s === "number" ? vs(s) : nH(s), kn = k => { const v = qOf(k).v; return [v, nH(k)]; };
    return drawnQ("sz" + s + R.join(), { full:true, ask:`Is each answer less than ${S}, or more than ${S}? Decide without working them out.`, steps:(L, key) => sortT(R.map(([op, k]) => { const [v, h] = kn(k), up = op === "x" ? v > 1 : v < 1; return [exH(S, op, h), up ? "m" : "l", op === "x" ? `${v < 1 ? "only part" : "more than one lot"} of ${S}` : `the pieces are ${v < 1 ? "smaller than 1, so more fit" : "bigger than 1, so fewer fit"}`]; }), [["l", "Less"], ["m", "More"]], key, "", li >= 1 ? "How do you know?" : "", L), why:"Compare the second number with 1." });
  }
  /* ---------- H: multiply on squares ---------- */
  function wArea(level, i, o, used){
    const li = li_(level);
    if(li <= 1){ const dec = i % 2 === 1, z = uq(used, () => { if(dec){ const a = rnd(2, 9), b = rnd(2, 9); return { a, b, da:10, db:10 }; } const [a, da] = frR(2, li ? 6 : 4), [b, db] = frR(2, li ? 7 : 5); return da * db < 6 ? null : { a, da, b, db }; }, y => "H" + [y.a, y.da, y.b, y.db]), { a, b, da, db } = z, A = dec ? DN(`0.${a}`) : FN(a, da), B = dec ? DN(`0.${b}`) : FN(b, db), N = a * b, D = da * db, pic = k => picS(rectQ({ da, db, na:k ? a : 0, nb:k ? b : 0, H:1, V:1, u:200, no:!k }), .2);
      return drawnQ("ar" + [a, da, b, db], { side:true, ask:`The square is 1 by 1. Shade a rectangle that is ${nmH(A)} by ${nmH(B)}.`, fig:() => pic(0), figKey:() => pic(1), steps:(L, key) => NB1("Parts shaded:", N, key) + NB1("Parts in the square:", D, key) + SENP(`${j3(nmH(A), "×", nmH(B))} = ${dec ? key ? gK(decT(rat(N, 100))) : LNF() : FBX(key, N, D)}`), why:`${a} ${a === 1 ? "row" : "rows"} of ${b} ${N === 1 ? "is 1 part" : `are ${N} parts`}, out of ${da} rows of ${db}.${!dec && gcdF(N, D) > 1 ? ` ${fH(N, D)} = ${vH(rat(N, D))}.` : ""}` }); }
    const { q, R } = uq(used, () => { const q = hmLev(2, level, z => mdR(Object.assign({}, z, { tab:2 })).np === 4); return { q, R:mdR(Object.assign({}, q, { tab:2 })) }; }, y => "H" + y.q.a + "x" + y.q.b), dec = R.dec, wa = floQ(R.A.q), wb = floQ(R.B.q), fa = frcQ(R.A.q), fb = frcQ(R.B.q), ua = Math.max(30, 86 / Math.max(1, wa)), H = r => numT(r, dec), xs = [0, 150, 232], ys = [0, 74, 128];
    /* not to scale: four pieces with room to write */
    const pic = key => { let s = ""; [[0, 0, wa, wb], [0, 1, wa, fb], [1, 0, fa, wb], [1, 1, fa, fb]].forEach(([r, c, x, y]) => { const X = 58 + xs[c], Y = 40 + ys[r], W = xs[c + 1] - xs[c], Hh = ys[r + 1] - ys[r], p = rMul(typeof x === "number" ? Rq(x) : x, typeof y === "number" ? Rq(y) : y); s += `<rect x="${X}" y="${Y}" width="${W}" height="${Hh}" fill="#fff" stroke="${COLF.a}" stroke-width="2.4"/>` + (key ? numG(X + W / 2, Y + Hh / 2, dec ? DN(decT(p)) : xq(p), 20, COLF.ok) : ""); }); const T = (v, x, y) => numG(x, y, typeof v === "number" ? DN(String(v)) : dec ? DN(decT(v)) : xq(v), 20, COLF.ink); return picS(svgQ(300, 176, s + T(wb, 58 + 75, 20) + T(fb, 58 + 191, 20) + T(wa, 28, 40 + 37) + T(fa, 28, 40 + 101), "rectP", "A rectangle cut into four pieces at the whole numbers. Not drawn to scale"), .25); };
    return drawnQ("pc" + q.a + q.b, { ask:`${exH(H(R.A.q), "x", H(R.B.q))}. The rectangle is cut at the whole numbers. Write the area of each piece. (Not to scale.)`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => ANS("All four together:", H(R.v), key), why:`${R.P.map(p => H(p.v)).join(" + ")} = ${H(R.v)}.` });
  }
  const NB1 = (lab, v, key) => `<div class="stp ind">${WD0(lab)}${BXK(v, key, "s")}</div>`;
  /* ---------- I: multiply ---------- */
  function wMul(level, i, o, used){
    const li = li_(level); if(li === 0) return quizQ(used, [mdRows], level, "I"); if(li === 1 && i % 2) return quizQ(used, [mdMulF, mdMulM], level, "I"); if(li >= 2 && i % 2) return quizQ(used, [mdMissF, mdMulM, mdMulF], level, "I");
    const [a, b] = uq(used, () => { const a = li === 1 ? rnd(3, 9) : rnd(11, 29), b = li === 3 ? rnd(11, 29) : rnd(3, 9); return a === b || a % 10 === 0 || b % 10 === 0 ? null : [a, b]; }, y => "I" + y), dv = (x, p) => decT(rat(x, Math.pow(10, p))), S = shuffle(li === 1 ? [[1, 0], [1, 1], [0, 2]] : li === 2 ? [[1, 1], [0, 2], [2, 0], [2, 1]] : [[1, 1], [2, 1], [1, 2], [2, 2]]).slice(0, li === 1 ? 3 : 4), Q = S.map(([p, q]) => [`${dv(a, p)} × ${dv(b, q)}`, dv(a * b, p + q)]);
    return drawnQ("kn" + [a, b], { ask:`${a} × ${b} = ${a * b}. Use it to write these. Check that each answer is about the right size.`, steps:(L, key) => PARTS(Q.map(z => [`<span class="nw">${z[0]} =</span>`, z[1]]), key, true), why:"Tenths of tenths are hundredths, and tenths of hundredths are thousandths." });
  }
  /* ---------- J: how many fit ---------- */
  function fitS(w, L, M, key){ const N = w * L, W = 440, pw = (W - 4) / N, h = 46; let s = `<rect x="2" y="6" width="${W - 4}" height="${h}" fill="#fff"/>`; if(key) for(let k = 0; k * M < N; k++) s += `<rect x="${f1n(2 + k * M * pw)}" y="6" width="${f1n(Math.min(M, N - k * M) * pw)}" height="${h}" fill="${(k + 1) * M > N ? "#fde68a" : k % 2 ? "#dcfce7" : "#86efac"}"/>`; for(let j = 1; j < N; j++) s += `<line x1="${f1n(2 + j * pw)}" x2="${f1n(2 + j * pw)}" y1="6" y2="${6 + h}" stroke="${j % L ? "#93a4ba" : COLF.ink}" stroke-width="${j % L ? 1.3 : 3}"/>`; return svgQ(W, h + 30, s + `<rect x="2" y="6" width="${W - 4}" height="${h}" fill="none" stroke="${COLF.line}" stroke-width="2.4"/>` + upTo(w + 1).map(j => txG(clamp(2 + j * L * pw, 8, W - 8), h + 26, String(j), 16, COLF.mut, "middle", "ui")).join(""), "barsP", `A bar ${w} long, with every whole cut into ${L} parts`); }
  function wFit(level, i, o, used){
    const li = li_(level); if(li === 3) return quizQ(used, [mdFit], level, "J"); if(li >= 1 && i % 2) return quizQ(used, li === 1 ? [mdFitD, mdFit] : [mdFit], level, "J");
    const z = uq(used, () => { const [m, d] = frR(2, li === 2 ? 5 : 6), w = rnd(li ? 2 : 1, 4), N = w * d; return N > 24 || N < 4 || (N % m === 0) !== (li < 2) || (li < 2 && N / m < 2) || li === 1 && m === 1 ? null : { m, d, w }; }, y => "J" + [y.w, y.m, y.d]), { m, d, w } = z, N = w * d, f = Math.floor(N / m), r = N % m, v = rat(N, m);
    return drawnQ("ft" + [w, m, d], { ask:`${exH(w, "d", fH(m, d))}: mark pieces of ${fH(m, d)} along the bar. ${r ? "How many fit, and what is left?" : "How many fit?"}`, fig:() => picS(fitS(w, d, m, false)), figKey:() => picS(fitS(w, d, m, true)), steps:(L, key) => r ? NB1("Whole pieces that fit:", f, key) + ANS("Left over:", ptS(r, d), key) + ANS("One piece is:", ptS(m, d), key) + ANS("The answer:", vH(v), key) : NB1("The answer:", f, key), why:r ? `What is left is ${fH(r, m)} of a piece, so ${wH(f, r, m)} pieces fit.` : `${w} is ${ptS(N, d)}, and ${N} ÷ ${m} = ${f}.` });
  }
  /* ---------- K: why turn it over ---------- */
  function wTurn(level, i, o, used){
    const li = li_(level); if(li === 0) return i % 2 ? quizQ(used, [mdTank], level, "K") : turnT([1, 1, 1], [2, 3, 4, 5, 6, 8, 10], 0, used); if(i % 2) return quizQ(used, li === 1 ? [mdTank] : [mdOne, mdTank], level, "K");
    return turnT(li === 1 ? [1, 2, 2] : li === 2 ? [2, 3, 3] : [4, 5, 3], li === 1 ? [3, 5, 7] : li === 2 ? [4, 5, 7, 8] : [6, 7, 8, 9, 11], li, used);
  }
  function turnT(T, B, li, used){
    const R = T.map(t => uq(used, () => { const d = pick(B); return d > t && prop(t, d) ? [t, d] : null; }, y => "K" + y.join("/"))), as = li === 0 ? [2, 5] : [2, rnd(3, 5)];
    return drawnQ("tn" + R.map(r => r.join("/")).join(), { full:true, ask:"How many of each piece fit? Find how many fit in 1 first.", steps:(L, key) => TQF(["Piece", "In 1", ...as.map(a => `In ${a}`), "So dividing by the piece is the same as"], R.map(([n, d]) => [fH(n, d), { a:vH(rat(d, n)) }, ...as.map(a => ({ a:vH(rat(a * d, n)) })), { a:`multiplying by ${n === 1 ? d : fH(d, n)}`, f:`<span class="wd">multiplying by</span>` }]), key, "tnT"), why:R.filter(r => r[0] > 1).slice(0, 1).map(([n, d]) => `${pN(d, d)} make 1. Each piece is ${ptS(n, d)}, so ${d} ÷ ${n} = ${fH(d, n)} pieces fit in 1.`).join("") || `${cap(partsW(R[0][1]))}: ${R[0][1]} of them make 1, and every whole has that many.` });
  }
  /* ---------- L: estimate, then calculate ---------- */
  function estOne(li){
    for(;;){ const op = pick(["x", "d"]), b = pick(li === 0 ? [2.1, 4.9, 9.8, 3.1, 5.2, 1.9] : li === 1 ? [4.9, 9.8, 0.52, 2.1, 0.48, 1.9, 5.1] : li === 2 ? [0.48, 0.52, 9.8, 0.19, 4.9, 19.7, 0.26] : [0.48, 0.21, 0.098, 0.52, 0.051, 0.26, 19.6]), eb = b < .06 ? .05 : b < .11 ? .1 : b < .22 ? .2 : b < .3 ? .25 : b < .6 ? .5 : Math.round(b), ea = rnd(2, li ? 12 : 9) * (li > 1 ? pick([1, 5, 10]) : 10), a = r6(ea + pick([-1, 1]) * ea * pick([.01, .02, .03])), E = r6(op === "x" ? ea * eb : ea / eb), v = op === "x" ? a * b : a / b, A = Math.round(a * 10) / 10; if(A === ea || isInt(A) && li > 1 || E < 1 || !isInt(r6(E * 10)) || Math.abs(v / E - 1) > .12 || Math.abs(E * 100 % 100) > 0 && li < 2) continue; return { op, a:A, b, ea, eb, E, v:op === "x" ? A * b : A / b }; }
  }
  function wEst(level, i, o, used){
    const li = li_(level); if(li >= 2 && i % 3 === 2) return quizQ(used, [mdTrust], level, "L"); if(li === 0) return quizQ(used, [mdEst], level, "L"); if(li === 1 && i % 2) return quizQ(used, [mdEst], level, "L");
    const R = [...Array(4).keys()].map(() => uq(used, () => estOne(li), y => "L" + y.a + y.op + y.b)), c = li >= 2;
    return drawnQ("es" + R.map(r => r.a + r.op + r.b).join(), { full:true, ask:c ? "Change each one to easy numbers and estimate. Then use a calculator, and write the answer to 2 decimal places. Is it close to your estimate?" : "Change each one to numbers that are close and easy. Then estimate the answer.", steps:(L, key) => TQF(["", "Easy numbers", "Estimate"].concat(c ? ["Calculator"] : []), R.map(r => [exH(vs(r.a), r.op, vs(r.b, 3)), { a:exH(vs(r.ea), r.op, vs(r.eb)) }, { a:`about ${vs(r.E)}` }].concat(c ? [{ a:rd(r.v, 2).toFixed(2).replace(/^-/, MINUS) }] : [])), key, "even"), why:"Other easy numbers are fine. The estimate should be close to the answer." });
  }
  /* ---------- M: around us ---------- */
  const wProb = (level, i, o, used) => quizQ(used, { sweet:[mnProb, mdProb], mild:[mdProb, mnProb], medium:[mdProb, mnTwoStep, mnProb], spicy:[mnTime, mdBuy, mdStory, mdProb] }[level], level, "M");
  /* ---------- N: in other topics ---------- */
  const wTopic = (level, i, o, used) => quizQ(used, { sweet:[mxChance, mxEq], mild:[mxEq, mxMean, mxArea, mxChance], medium:[mxEq, mxArea, mxChance, mxMean], spicy:[mxEq, mxMean, mxChance, mxArea] }[level], level, "N");
  /* ---------- O: spot the mistake · P: always, sometimes, never ---------- */
  const wMis = (level, i, o, used) => quizQ(used, [l => mnMis(l === "sweet" ? "mild" : l), l => mdMis(l === "spicy" ? "spicy" : "medium")], level, "O", { full:true });
  const wAsn = (level, i, o, used) => quizQ(used, [mnAsn, mdAsn], level, "P", { full:true, steps:null });
  /* ---------- Q: pieces to cut out ---------- */
  const PCS = ["1/2", "3/4", "2/3", "2/5", "1 1/2"], PCR = [[3, "1/2"], [3, "3/4"], [2, "2/3"], [3, "1 1/2"], [3, "2/3"], [1, "2/5"], [2, "3/4"]];
  function piecesS(){ const U = 290, h = 50; let x = 4, y = 4, s = ""; PCS.forEach((t, j) => { const q = qOf(t), w = U * q.v; if(x + w > 876){ x = 4; y += h + 12; } s += `<rect x="${f1n(x)}" y="${y}" width="${f1n(w)}" height="${h}" fill="${["#dbeafe", "#fef3c7", "#dcfce7", "#fce7f3", "#ede9fe"][j]}" stroke="${COLF.ink}" stroke-width="2" stroke-dasharray="7 5"/>` + numG(x + w / 2, y + h / 2, N_(t), 25, COLF.ink); x += w + 14; }); return svgQ(880, y + h + 6, s, "stripP", "Five pieces to cut out: a half, three quarters, two thirds, two fifths, and one and a half"); }
  function tapeS(key, a, b){ const U = 290, h = 34; let s = ""; const q = b && qOf(b).v; if(key && b) for(let k = 0; (k + 1e-9) * q < a; k++) s += `<rect x="${f1n(4 + k * q * U)}" y="4" width="${f1n(Math.min(q, a - k * q) * U)}" height="${h}" fill="${(k + 1) * q > a + 1e-9 ? "#fde68a" : k % 2 ? "#dcfce7" : "#86efac"}"/>`; for(let j = 0; j <= 3; j++) s += `<line x1="${4 + j * U}" x2="${4 + j * U}" y1="0" y2="${h + 8}" stroke="${COLF.ink}" stroke-width="3"/>` + txG(clamp(4 + j * U, 10, 870), h + 26, String(j), 17, COLF.ink, "middle", "ui"); return svgQ(880, h + 32, s + `<path d="M4 4H${4 + 3 * U}M4 ${4 + h}H${4 + 3 * U}" stroke="${COLF.line}" stroke-width="2"/>`, "stripP", "A tape 3 wholes long"); }
  function wPieces(level, i, o, used){
    if(used.has("Q")) return null; used.add("Q"); const S = k => picS(piecesS(), .2, 176) , t = (key, a, b) => picS(tapeS(key, a, b), .2, 176);
    return drawnQ("pieces", { full:true, cc:"wsStr", ask:"Cut out the five pieces. Lay a piece along a tape again and again from 0, and mark where it ends each time. How many fit? If some is left over, what part of <b>another piece</b> is it?", fig:() => S(), steps:(L, key) => [[3, "3/4"], [3, "2/3"], [1, "2/5"]].map(([a, b]) => `<div class="ind tapeR">${t(key, a, b)}</div>`).join("") + TQF(["", "Whole pieces that fit", "Part of another piece", "Answer"], PCR.map(([a, b]) => { const v = rDiv(Rq(a), qOf(b)), w = floQ(v), r = frcQ(v); return [exH(a, "d", nH(b)), { a:w }, { a:r.n ? vH(r) : "none" }, { a:vH(v) }]; }), key, "even pcT") + QL("Which answers are bigger than the number you started with? Why?", "All the ones where the piece is less than 1: more of them fit", key), why:"" });
  }
  /* ---------- R: make one to fit ---------- */
  const wMake = (level, i, o, used) => quizQ(used, [() => mnMake(level), () => mdMakeM(level), () => mdMakeD(level)], level, "R");
  /* ---------- S: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), hi = [5, 6, 8, 10][li], f = k => uq2(used, () => frR(2, hi), y => "S" + k + y, () => "r" + Math.random()), rf = p => rat(...p), a = f("a"), b = f("b"), c = f("c"), d = f("d"), e = f("e"), g = f("g"), w = rnd(2, [3, 5, 7, 9][li]), x = rnd(2, 9), y = rnd(2, 9), m = rAdd(Rq(rnd(1, 3)), rf(b)), m2 = rAdd(Rq(rnd(1, 3)), li ? rf(c) : rat(rnd(1, b[1] - 1) || 1, b[1])), big = rAdd(m, Rq(rnd(1, 3)));
    const Q = [[`${j3(1, MINUS, fH(...a))}`, vH(rSub(Rq(1), rf(a)))], [`${j3(w, MINUS, fH(...d))}`, vH(rSub(Rq(w), rf(d)))], [`${j3(vH(m), "+", vH(m2))}`, vH(rAdd(m, m2))], [`${j3(vH(rAdd(big, Rq(1))), MINUS, vH(m2.v < big.v ? m2 : m))}`, vH(rSub(rAdd(big, Rq(1)), m2.v < big.v ? m2 : m))], [`${j3(fH(...e), "×", fH(...g))}`, vH(rMul(rf(e), rf(g)))], [`${exH(w, "d", fH(...a))}`, vH(rDiv(Rq(w), rf(a)))], [`0.${x} × ${li > 1 ? "0." : ""}${y}`, decT(rat(x * y, li > 1 ? 100 : 10))], [`${exH(decT(rat(x * y, li > 1 ? 100 : 10)), "d", `0.${x}`)}`, decT(rat(li > 1 ? y : y * 1, li > 1 ? 10 : 1))]];
    return drawnQ("fl" + [a, b, c, d].join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Add mixed numbers", "Wholes, then parts, with a box for each. Parts of different sizes from Mild.", "2 3/5 + 1 4/5 = 3 7/5 = 4 2/5", "Do the parts make another whole?", SAFE(wAdd), { max:30 }),
    T_("B", "#c2410c", "#fff7ed", 2, "Take from a whole number", "Bars to cross out at Sweet and Mild: cut one whole up first.", "3 − 3/8: 3 = 2 8/8, so 2 5/8", "Cut one whole up.", SAFE(wWhole), { max:30 }),
    T_("C", "#be185d", "#fdf2f8", 2, "Take a mixed number away", "Is there enough to take from? If not, cut one whole up.", "4 1/5 − 1 3/5 = 3 6/5 − 1 3/5", "Is there enough?", SAFE(wSub), { max:30 }),
    T_("D", "#6d28d9", "#faf5ff", 2, "Look first", "Decide about the answer before you work it out.", "3 7/8 + 2 9/10 is a bit less than 7", "Don’t work it out yet.", SAFE(wLook), { max:12 }),
    T_("E", "#0f766e", "#f0fdfa", 2, "An easier way", "Count up on a line. Then change both numbers to make it easier.", "6 − 2 3/4: 1/4 more to 3, then 3", "Count up.", SAFE(wEasy), { max:12 }),
    T_("F", "#4338ca", "#eef2ff", 2, "Missing numbers", "Fill the gap, and pyramids of bricks from Medium.", "1 2/3 + □ = 4", "What do you know already?", SAFE(wMiss), { max:20 }),
    T_("G", "#0369a1", "#f0f9ff", 1, "More or less than you started with?", "Multiply and divide by numbers a little more or a little less than 1.", "20 ÷ 3/4 is more than 20", "Compare it with 1.", SAFE(wSize), { max:8 }),
    T_("H", "#15803d", "#f0fdf4", 2, "Multiply on squares", "Shade a rectangle and count. From Medium, four pieces to add.", "0.3 × 0.7 is 21 hundredths", "Rows and columns.", SAFE(wArea), { max:20 }),
    T_("I", "#a21caf", "#fdf4ff", 2, "Multiply fractions and decimals", "Lots of a fraction, a fraction of a fraction, and one fact used for many decimals.", "7 × 6 = 42, so 0.7 × 0.6 = 0.42", "How big should it be?", SAFE(wMul), { max:20 }),
    T_("J", "#0e7490", "#ecfeff", 2, "How many fit?", "Mark the pieces along a bar. Some is left over from Medium.", "3 ÷ 2/3: 4 pieces, and half of another", "Mark them and count.", SAFE(wFit), { max:20 }),
    T_("K", "#b45309", "#fffbeb", 1, "Why turn it over?", "How many fit in 1, then in 2 and more. Find the whole from a part.", "3/2 pieces of 2/3 fit in 1", "Find how many fit in 1.", SAFE(wTurn), { max:6 }),
    T_("L", "#7c3aed", "#f5f3ff", 1, "Estimate, then calculate", "Easy numbers first. A calculator to check, at Medium and Spicy.", "59.2 × 0.48 is about 60 × 0.5 = 30", "About how big?", SAFE(wEst), { max:8 }),
    T_("M", "#be123c", "#fff1f2", 2, "Around us", "Choose the calculation, then answer it.", "How many 3/4 L jugs from 6 L?", "What is it asking?", SAFE(wProb), { max:16 }),
    T_("N", "#475569", "#f8fafc", 2, "In other topics", "Fractions and decimals in equations, probability, averages, perimeter and area.", "x + 1 3/4 = 4", "The same numbers, a new place.", SAFE(wTopic), { max:16 }),
    T_("O", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s working to put right.", "“4 1/5 − 1 3/5 = 3 2/5”", "What went wrong?", SAFE(wMis), { max:8 }),
    T_("P", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements to test with numbers of your own.", "“Dividing makes a number smaller”", "Can you find one that breaks it?", SAFE(wAsn), { max:4, na:LO, naWhy:"Medium and Spicy" }),
    T_("Q", "#334155", "#f8fafc", 1, "Pieces to cut out", "A page to do: lay a piece along a tape until it runs out. How many fit?", "2 ÷ 3/4: 2 pieces, and 2/3 of another", "Scissors.", SAFE(wPieces), { max:1, off:true, tag:"scissors", tagCls:"extra" }),
    T_("R", "#a16207", "#fefce8", 2, "Make one to fit", "The answer is given. Find numbers that make it.", "two numbers that multiply to 12, one of them less than 1", "Try, then change one.", SAFE(wMake), { max:6, na:LO, naWhy:"Medium and Spicy", off:true, mix:true, tag:"puzzle", tagCls:"extra" }),
    T_("S", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones with + − × ÷.", "4 − 2/3 = 3 1/3", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  TYPES.forEach(z => { const h = z.head(), x = z.ex(); z.ex = () => `<span>${FRZ(x)}</span>`; z.head = () => FRZ(h); z.desc = FRZ(z.desc); });
  function example(o){
    OPTS = o; if(!["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "R", "S"].some(onT)) return "";
    const add = ["A", "B", "C", "D", "E", "F"].some(onT), mul = ["G", "H", "I", "J", "K", "L", "Q"].some(onT);
    if(mul && !add) return exS(picS(fitS(3, 3, 2, true), .17), `how many pieces of ${fH(2, 3)} fit in 3?`, [["Cut", "3 = 9 thirds", "count in thirds"], ["Fit", "9 ÷ 2 = 4, and 1 left", ""], ["Left", `1 third is ${fH(1, 2)} of a piece`, "a piece is 2 thirds"], ["So", `${exH(3, "d", fH(2, 3))} = ${wH(4, 1, 2)}`, ""]]);
    return exS(BARS([{ n:16, d:5, W:4 }], { h:40, k:.17 }), `${j3(wH(3, 1, 5), MINUS, wH(1, 4, 5))}`, [["Look", `${fH(1, 5)} is less than ${fH(4, 5)}`, "not enough to take from"], ["Cut", `${wH(3, 1, 5)} = ${wH(2, 6, 5)}`, "1 whole is 5 fifths"], ["Take", `${j3(wH(2, 6, 5), MINUS, wH(1, 4, 5))} = ${wH(1, 2, 5)}`, ""], ["Check", `${j3(wH(1, 2, 5), "+", wH(1, 4, 5))} = ${wH(3, 1, 5)}`, ""]]);
  }
  startPage({ title:"Operating with Mixed Numbers, Fractions and Decimals", paper:"Mixed Numbers, Fractions and Decimals", code:() => "Stage 4 · MA4\u2011FRC\u2011C\u201101",
    types:TYPES, levels:LV_(["bars and squares to work on, a box for every step", "cut one whole up, and count in the same parts", "some is left over, and less is printed", "work backwards, and explain why"]), example,
    yourTurn:turnQ([["AC", "Write two mixed numbers whose parts make exactly another whole."], ["B", "What do you take from 10 to leave 6 2/7? How do you know?".replace("6 2/7", wH(6, 2, 7))], ["DE", "Write a subtraction that is easier to do by counting up."], ["F", "Make a pyramid of your own with one brick missing."], ["G", "Write a division with an answer that is bigger than the number you started with."], ["HI", "Draw a rectangle to show 1.5 × 2.5. How many pieces?"], ["JK", "Write a division with an answer of exactly 2 1/2.".replace("2 1/2", wH(2, 1, 2))], ["L", "Write a calculation with an answer of about 20, but not exactly 20."], ["M", "Write a story for 6 ÷ 3/4, and one for 6 × 3/4.".replace(/3\/4/g, fH(3, 4))]], ["Write a question like one on this page, and its answer. Swap with someone.", "Choose one answer on this page. How could you check it another way?"]),
    api:{} });
