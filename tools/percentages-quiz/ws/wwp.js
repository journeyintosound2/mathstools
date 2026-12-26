  /* =====================================================================
     WORKING WITH PERCENTAGES (tools/percentages-quiz/ws/wwp.js): the
     sections, their questions, and the percentage fan. The card, the
     scaffolds and the key are the fractions family's (ws/frc.js there).
     ===================================================================== */
  /* a question from the quizzes: the dollars are written with the amount */
  const P$ = f => level => { const it = f(level); if(!it) return it; const s = it.steps[0], show = (F0, d) => { if(F0 && !F0.show) F0.show = d ? amT(F0.ans, "$") : F0.unit === "%" ? vs(F0.ans, 2) : vs(F0.ans, 4); };
    if(s.t === "num" && !s.chk){ const d = /\$@0@/.test(s.tpl); s.fields.forEach(F0 => show(F0, d)); if(d) s.tpl = s.tpl.replace("$@0@", "@0@"); if(s.fields.length === 1 && /^@0@%$/.test(s.tpl)) s.tpl = "@0@"; }
    if(s.t === "form") s.rows.forEach(r => show(r.field, !!r.pre)); return it; };
  const qzP = (used, L, level, sig, o) => quizQ(used, L.map(P$), level, sig, o), PIN = (sig, o) => drawnQ(sig, o), $T = v => amT(v, "$"), NBL = (lab, v, key, u) => ANS(lab, v, key, u);
  const pcS = (B, o, k) => picS(pctP(B, Object.assign({ W:460, h:34 }, o)), k || .172, 150);
  /* ---------- A: shade it, and read it ---------- */
  function wShade(level, i, o, used){
    const li = li_(level);
    if(li < 2){ const z = uq(used, () => { const A = pick(li ? [60, 80, 40, 120, 200, 50] : [20, 40, 60, 80, 50, 90, 30]), p = li ? pick([15, 35, 45, 65, 85, 55]) : pick([20, 30, 40, 60, 70, 80, 90]); return isInt(A * p / 100 * 2) ? { A, p } : null; }, y => "A" + y.A + "|" + y.p), { A, p } = z, n = li ? 20 : 10, pic = key => pcS([{ segs:[[0, A, "n"]].concat(key ? [[0, A * p / 100, "ok"]] : []), cuts:[A / n, A], at:[[A, $T(A)]] }], { max:A, rul:{ W:A } });
      return PIN("sh" + A + "|" + p, { ask:`The bar is ${$T(A)}. Shade ${pT(p)} of it.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => NBL(li ? "5% of it:" : "10% of it:", $T(A / n), key) + NBL(`${pT(p)} of it:`, $T(A * p / 100), key), why:howOf(p, A, "$") }); }
    const z = uq(used, () => { const A = pick([80, 120, 160, 200, 240, 60]), P = shuffle(li === 2 ? [25, 40, 65, 90, 15, 75] : [12.5, 35, 62.5, 95, 5, 87.5]).slice(0, 3).sort((a, b) => a - b); return P.every((p, j) => !j || p - P[j - 1] >= 15) ? { A, P } : null; }, y => "A" + y.A + "|" + y.P), { A, P } = z, pic = key => pcS([{ segs:[[0, A, "n"]], at:(key ? P.map(p => [A * p / 100, $T(A * p / 100), COLF.ok]) : []).concat([[A, $T(A)]]) }], { max:A, h:30, rul:{ W:A, bare:!key, every:50, tick:50, marks:key ? P.map(p => [p, pT(p), COLF.ok]) : [] } });
    return PIN("mk" + A + P.join(), { ask:`Mark ${listAnd(P.map(pT))} on the bar, and write the amount at each one.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => key ? "" : wls(1), why:`${P.map(p => `${pT(p)} of ${$T(A)} is ${$T(A * p / 100)}`).join(", ")}.` });
  }
  /* ---------- B: what is 100%? ---------- */
  const wWhole = (level, i, o, used) => qzP(used, { sweet:[ppWhole, gpWhole], mild:[udWhole, ppWhole, gpWhole], medium:[ppMix, ppScale, udWhole], spicy:[ppRest, ppWhole, ppScale] }[level], level, "B");
  /* ---------- C: a percentage of an amount: a table, then in words ---------- */
  function wOf(level, i, o, used){
    const li = li_(level); if(i % 2) return qzP(used, { sweet:[ppEasy, ppTens], mild:[ppOf], medium:[ppPlan, ppSwap, ppCalcP], spicy:[ppCalcP, ppSwap] }[level], level, "C");
    const T = [[100, 50, 10, pick([20, 30]), pick([70, 90, 60])], [100, 10, 5, pick([30, 40, 20]), pick([35, 45, 15])], [100, 10, 1, pick([12, 21, 31]), pick([2.5, 7.5])], [100, 1, pick([17, 23, 34]), .5, pick([17.5, 12.5, 62.5])]][li], A = uq(used, () => pick([[20, 40, 60, 80, 120], [60, 80, 140, 200, 240], [200, 400, 80, 160, 600], [240, 360, 520, 1200, 84]][li]), y => "C" + y), u = pick(["$", "$", "L", "g", "km"]);
    return PIN("tb" + A + u + T.join(), { full:true, ask:`Fill in the table. Use the easy ones to make the others.`, steps:(L, key) => TBi([{ h:"Percentage", v:T.map(pT) }, { h:"Amount", v:T.map(p => amT(A * p / 100, u)), b:T.map((p, j) => j > 0) }], key, "pcTb"), why:`${pT(T[4])}: ${planP(T[4]).length === 1 && li === 0 ? `${T[4] / 10} lots of 10%` : planP(T[4]).map(([b, n]) => n > 1 ? `${n} × ${pT(b)}` : pT(b)).join(" + ")}.` });
  }
  /* ---------- D: fractions, decimals and percentages of the same amount ---------- */
  function wThreeW(level, i, o, used){
    const li = li_(level), P0 = [[[1, 2], [1, 4], [1, 5], [1, 10], [3, 4], [3, 10]], [[2, 5], [3, 4], [7, 10], [3, 5], [9, 10], [1, 20]], [[3, 8], [7, 20], [4, 5], [11, 20], [5, 8], [3, 25]], [[7, 8], [13, 20], [5, 4], [17, 25], [3, 40], [3, 2]]][li], A = [[40, 60, 80, 20], [60, 80, 120, 200], [200, 400, 80], [400, 800, 1200]][li]; const z = uq(used, () => { const a = pick(A), R = shuffle(P0).filter(([n, d]) => isInt(a * n / d * 2)).slice(0, 4); return R.length === 4 ? { a, R } : null; }, y => "D" + y.a + y.R.join("|")), { a, R } = z, D = R.map(([n, d], j) => { const p = n / d * 100; return { f:FR(n, d), dc:vs(n / d, 4), p:pT(p), v:$T(a * n / d), give:li === 0 ? j % 2 ? 2 : 0 : j % 3 }; });
    return PIN("td" + a + R.join("|"), { full:true, ask:`Each row is the same part of <b>${$T(a)}</b>, written in three ways. Fill in the table.`, steps:(L, key) => TQF(["Fraction", "Decimal", "Percentage", `How much of ${$T(a)}?`], D.map(d => [d.give === 0 ? d.f : { a:d.f }, d.give === 1 ? n_(d.dc) : { a:d.dc }, d.give === 2 ? n_(d.p) : { a:d.p }, { a:d.v }]), key, "even"), why:`For example, ${D[0].f} of ${$T(a)} is ${n_(`${a} ÷ ${R[0][1]}`)}${R[0][0] > 1 ? `, then × ${R[0][0]}` : ""}.` });
  }
  /* ---------- E: one amount as a percentage of another ---------- */
  function wPart(level, i, o, used){
    const li = li_(level); if(li >= 2) return qzP(used, li === 2 ? [ppUnit, ppPartC, ppMix] : [ppOver, ppLabel, ppUnitC], level, "E"); if(li === 1 && i % 3 === 2) return qzP(used, [ppUnit], level, "E");
    const { q, R } = uq(used, () => { const q = partLev(level, (q, R) => !R.over && isInt(R.p) && R.dif === (li === 1) && isInt(100 * R.r.n / R.r.d)); return q ? { q, R:pwR(q) } : null; }, y => "E" + y.R.txt), r = R.r, B2 = R.B, need = 100 % B2 !== 0;
    return PIN("pt" + R.txt, { ask:`${R.txt} ${R.C.ask}`, fig:() => picS(ofP(R.p, R.B, R.u, { q:"p" })), figKey:() => picS(ofP(R.p, R.B, R.u, {})), steps:(L, key) => (R.dif ? NBL(`${cap(R.C.w)}, in ${uW(R.u, 2)}:`, vs(R.B), key) : "") + SENP(`${WD0("Part over whole:")} ${FBX(key, R.A, R.B)} = ${FRB_(key ? gK(R.p) : BX("n1"), 100)}`) + NBL("So it is", pT(R.p), key), why:howPc(R.A, R.B) });
  }
  /* ---------- F: up and down ---------- */
  const wChg = (level, i, o, used) => qzP(used, { sweet:[udOff], mild:[udChg], medium:[udMulC, udChg], spicy:[udMulC, udChg] }[level], level, "F");
  /* ---------- G: a change as one multiplication ---------- */
  function wMult(level, i, o, used){
    const li = li_(level), U = [[10, 20, 50, 25], [30, 15, 5, 40], [12, 8, 35, 2.5], [17.5, 125, .5, 6]][li], Dn = [[10, 20, 50, 25], [30, 15, 5, 45], [12, 4, 65, 8], [12.5, 2.5, 99, 6]][li], z = uq(used, () => { const A = pick([[40, 60, 80, 20], [40, 60, 200, 120], [50, 200, 250, 150], [80, 400, 240, 1200]][li]), R = shuffle(shuffle(U).slice(0, 2).map(p => [p, 1]).concat(shuffle(Dn).slice(0, 2).map(p => [p, 0]))); return R.every(([p]) => amX(A * p / 100, "$")) ? { A, R } : null; }, y => "G" + y.A + y.R.join("|")), { A, R } = z;
    return PIN("ml" + A + R.join("|"), { full:true, ask:`Each row is one change to a price of <b>${$T(A)}</b>. Fill in the table.`, steps:(L, key) => TQF(["The change", "How much of the old price is it now?", "Multiply by", "New price"], R.map(([p, up], j) => { const k = up ? 100 + p : 100 - p; return [li >= 1 && j === 3 ? { a:`${up ? "up" : "down"} ${pT(p)}` } : `${up ? "up" : "down"} ${pT(p)}`, { a:pT(k) }, li >= 1 && j === 3 ? n_(`× ${mT(k)}`) : { a:`× ${mT(k)}` }, { a:$T(A * k / 100) }]; }), key, "even mlT"), why:`The old price is 100%. ${cap(R[0][1] ? "up" : "down")} ${pT(R[0][0])} makes ${pT(R[0][1] ? 100 + R[0][0] : 100 - R[0][0])}.` });
  }
  /* ---------- H, I, J: the percentage change · back to 100% · two changes ---------- */
  const wPch = (level, i, o, used) => qzP(used, { sweet:[udPch], mild:[udPch], medium:[udPchC, udPch], spicy:[udBig, udPchC] }[level], level, "H");
  const wBack = (level, i, o, used) => qzP(used, { sweet:[udBack], mild:[udBack], medium:[udBefore, udBackC], spicy:[udBefore, udTwoBack, gpFind] }[level], level, "I");
  const wTwo = (level, i, o, used) => qzP(used, { sweet:[udTwo], mild:[udTwo], medium:[udTwo, udThere], spicy:[udOne, udOrder, udThere] }[level], level === "sweet" || level === "mild" ? "medium" : level, "J");
  /* ---------- K: receipts ---------- */
  function recS(R, key){ const W = 300, rh = 38; let y = 42, s = ""; const n = R.L.length, H = y + n * rh + 14; s = `<path d="M6 6H${W - 6}V${H}` + Array.from({ length:24 }, (z, i) => `l-12 ${i % 2 ? 7 : -7}`).join("") + `Z" fill="#fff" stroke="#64748b" stroke-width="1.8" stroke-linejoin="round"/>` + txG(W / 2, 29, R.t, 16, COLF.ink, "middle", "ui");
    R.L.forEach(([a, v, hid, bold]) => { if(bold) s += `<line x1="18" x2="${W - 18}" y1="${y + 2}" y2="${y + 2}" stroke="#334155" stroke-width="1.8"/>`; s += txG(20, y + 25, a, 16, COLF.ink, "start", "ui"); if(hid) s += `<rect x="${W - 122}" y="${y + 6}" width="104" height="28" rx="5" fill="#fff" stroke="#475569" stroke-width="1.8"/>`; if(!hid || key) s += txG(W - 26, y + 26, $2(v), 18, hid ? COLF.ok : COLF.ink, "end"); y += rh; }); return svgQ(W, H + 8, s, "recP", "A receipt"); }
  function wGst(level, i, o, used){
    const li = li_(level), Z = uq(used, () => { const c = v => amX(v, "$"), X = shuffle(["Haircut", "Football", "Backpack", "Desk lamp", "Phone case", "Umbrella", "Taxi", "Camp chair", "Torch"]).slice(0, 3), fw = pick([[40, 60, 80, 20, 90, 120], [45, 85, 32, 64, 125], [27.5, 48.9, 119, 64.2], [38.6, 149, 86.4, 12.5]][li]), bk = pick([[110, 55, 220], [77, 165, 132, 99, 44], [38.5, 71.5, 93.5, 126.5], [49.5, 214.5, 15.4, 330.55]][li]), gs = pick([[5, 3, 8], [4.5, 7, 12], [6.35, 3.9, 14.2], [9.95, 2.45, 17.25]][li]), T = [{ t:X[0], L:[["Before GST", fw, 0], ["GST (10%)", fw / 10, 1], ["Total", r6(fw * 1.1), 1, 1]] }, { t:X[1], L:[["Before GST", r6(bk / 1.1), 1], ["GST (10%)", r6(bk / 11), 1], ["Total", bk, 0, 1]] }, { t:X[2], L:[["Before GST", gs * 10, 1], ["GST (10%)", gs, 0], ["Total", r6(gs * 11), 1, 1]] }]; return T.every(r => r.L.every(z => c(z[1]))) ? T : null; }, y => "K" + y.map(r => r.L.map(z => z[1])).join());
    const pic = key => `<div class="recR">${Z.map(r => picS(recS(r, key), .184, 58)).join("")}</div>`;
    return PIN("gs" + JSON.stringify(Z.map(r => r.L[0][1])), { full:true, cc:"wsRec", ask:"GST is 10% of the price before. Fill in what is missing on each receipt.", fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => key || li < 2 ? "<span></span>" : `<div class="prfH ind">How do you find the GST when you only know the total?</div>` + wls(1), why:`When the total is known, it is 110%: 11 parts of 10%. So the GST is ${n_(`${$T(Z[1].L[2][1])} ÷ 11`)} = ${$T(Z[1].L[1][1])}.` });
  }
  /* ---------- L: profit and loss, out of what? ---------- */
  function wPl(level, i, o, used){
    const li = li_(level), L0 = (li === 0 ? PL5.sweet : li === 1 ? PL5.mild : PL5.med.concat(PL5.mild)).filter(([a, b]) => { const c = Math.abs(b - a); return isInt(r6(c / a * 1000)) && (li === 0 || isInt(r6(c / b * 1000))); }), n = li === 0 ? 3 : 4, R = uq(used, () => { const S = shuffle(L0).slice(0, n); return S.some(z => z[1] > z[0]) && S.some(z => z[1] < z[0]) ? S : null; }, y => "L" + y.join("|"));
    const gv = j => li < 3 ? 0 : j === 1 ? 1 : j === 3 ? 2 : 0;
    return PIN("pl" + R.join("|"), { full:true, ask:li ? "Is each one a profit or a loss? Write it as a percentage of the cost, and then of the selling price." : "Is each one a profit or a loss? How much is it, as a percentage of the cost?", steps:(L, key) => TQF(["Cost", "Sold for", "Profit or loss?", "How much?", "% of the cost"].concat(li ? ["% of the selling price"] : []), R.map(([a, b], j) => { const c = Math.abs(b - a), w = b > a ? "profit" : "loss"; return [gv(j) === 1 ? { a:$T(a) } : $T(a), gv(j) === 2 ? { a:$T(b) } : $T(b), gv(j) ? w : { a:w }, gv(j) ? $T(c) : { a:$T(c) }, { a:pT(c / a * 100) }].concat(li ? [{ a:pT(c / b * 100) }] : []); }), key, "even"), why:li ? "The money is the same each time, but 100% is the cost and then the selling price." : "The cost is 100%." });
  }
  /* ---------- M, N: prices · of what? ---------- */
  const wSet = (level, i, o, used) => qzP(used, { sweet:[gpSet, gpStall], mild:[gpSet, gpStall], medium:[gpFind, gpSet, gpStallC], spicy:[gpChain, gpFind, gpSale, gpHalf] }[level], level, "M");
  const wWhat = (level, i, o, used) => qzP(used, { sweet:[ppSame, udSort], mild:[gpBoth, udTab], medium:[ppCmp, gpBigger, udSort], spicy:[gpPco, ppCmp, ppOrd, gpBigger] }[level], level, "N");
  /* ---------- O, P: mistakes · always, sometimes, never ---------- */
  const lm = l => l === "sweet" ? "mild" : l, wMis = (level, i, o, used) => qzP(used, [l => ppMis(lm(l)), l => udMis(lm(l)), l => gpMis(lm(l))], level, "O", { full:true });
  const wAsn = (level, i, o, used) => qzP(used, [ppAsn, udAsn, gpAsn], level, "P", { full:true, steps:null });
  /* ---------- Q: the percentage fan ---------- */
  const FANW = 840, FANH = 400, STRP = [60, 100, 80, 50], SK = 7.5;      // 1 unit of the picture is 0.2 mm: $1 is 1.5 mm
  function fanS(){ const ax = 440, ay = 12, x0 = 20, by = ay + FANH; let s = ""; for(let y = ay + 40; y < by; y += 20) s += `<line x1="${f1n(ax + (x0 - ax) * (y - ay) / FANH)}" x2="${f1n(ax + (x0 + FANW - ax) * (y - ay) / FANH)}" y1="${y}" y2="${y}" stroke="#e2e8f0" stroke-width="1.2"/>`;
    for(let p = 0; p <= 100; p += 5){ const x = x0 + FANW * p / 100; s += `<line x1="${f1n(p % 10 ? ax + (x - ax) * .42 : ax)}" y1="${f1n(p % 10 ? ay + FANH * .42 : ay)}" x2="${f1n(x)}" y2="${by}" stroke="${p % 10 ? "#a78bfa" : "#6d28d9"}" stroke-width="${p % 50 ? p % 10 ? 1 : 1.9 : 3.2}"${p % 10 ? ' stroke-dasharray="5 4"' : ""}/>`; if(p % 10 === 0) s += txG(clamp(x, 24, 852), by + 24, p + "%", 20, "#6d28d9", "middle", "ui"); }
    return svgQ(880, by + 32, s, "fanP", "A fan of lines from one point: 0% to 100%"); }
  function stripsP(){ let s = "", y = 4; const one = (A, x, yy) => { const w = A * SK; let h = `<rect x="${x}" y="${yy}" width="${w}" height="46" fill="#fff" stroke="${COLF.ink}" stroke-width="1.8" stroke-dasharray="7 5"/>`; for(let v = 0; v <= A; v += 1) h += `<line x1="${f1n(x + v * SK)}" x2="${f1n(x + v * SK)}" y1="${yy}" y2="${yy + (v % 10 ? v % 5 ? 7 : 12 : 18)}" stroke="${COLF.ink}" stroke-width="${v % 5 ? .8 : 1.6}"/>`; for(let v = 0; v <= A; v += 10) h += txG(clamp(x + v * SK, x + 14, x + w - (A > 99 ? 21 : 17)), yy + 36, "$" + v, 15, COLF.ink, "middle", "ui"); return h; };
    s += one(100, 4, y); y += 52; s += one(80, 4, y); y += 52; s += one(60, 4, y) + one(50, 4 + 60 * SK + 18, y); y += 50; return svgQ(880, y, s, "stripP", "Four strips to cut out: $100, $80, $60 and $50"); }
  function wFan(level, i, o, used){
    if(used.has("Q")) return null; used.add("Q"); const li = li_(level), P = li ? [10, 25, 70, 45] : [10, 50, 20, 70], S = [50, 60, 80, 100];
    return PIN("fan", { full:true, cc:"wsStr", ask:"Cut out the four strips. Slide a strip up the fan and keep it level, until its top edge goes exactly from the 0% line to the 100% line. Now read the percentages along it.", fig:() => `<div class="fanF">${picS(fanS(), .2, 176)}${picS(stripsP(), .2, 176)}</div>`, steps:(L, key) => TQF(["Strip"].concat(P.map(p => p + "%")), S.map(A => [`$${A}`].concat(P.map(p => ({ a:$T(A * p / 100) })))), key, "even pcT") + QL("40% of a strip is $24. Which strip is it?", "The $60 strip", key) + QL("Why does the $50 strip fit higher up the fan than the $100 strip?", "Its 100% is a shorter length, so it fits where the fan is narrower", key), why:"" });
  }
  /* ---------- R: make one to fit ---------- */
  const wMake = (level, i, o, used) => qzP(used, [ppMakeP, udMakeS, udMakeTwo, gpMakePL], level, "R");
  /* ---------- S: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), z = uq(used, () => { const A = pick([20, 40, 60, 80, 120, 200]), B = pick([50, 60, 80, 200, 300]), a = pick([[10, 25, 50], [5, 30, 75], [15, 35, 12], [2.5, 17.5, 65]][li]), b = pick([[20, 50, 10], [40, 60, 5], [45, 85, 1], [.5, 12.5, 95]][li]), c = pick([[10, 50], [20, 25], [15, 30], [12.5, 35]][li]), d = pick([[10, 50], [20, 25], [5, 40], [2.5, 15]][li]), [m, n] = pick([[[5, 10], [10, 20], [5, 20]], [[12, 40], [9, 20], [15, 50]], [[7, 20], [36, 80], [18, 24]], [[45, 40], [21, 60], [13, 80]]][li]), g = pick([[30, 50, 80], [45, 120, 70], [24, 86, 150], [39, 15.5, 270]][li]), t = pick([[110, 55], [77, 132], [38.5, 93.5], [49.5, 214.5]][li]), k = pick([[50, 30], [20, 12], [40, 28], [35, 21]]); return [A, B, a, b, c, d, m, g, t, k].every(x => x) && [A * a, B * b, B * c, A * d].every(v => amX(v / 100, "$")) && isInt(r6(m / n * 10000)) ? { A, B, a, b, c, d, m, n, g, t, k } : null; }, y => "S" + Object.values(y).join());
    const { A, B, a, b, c, d, m, n, g, t, k } = z, Q = [[`${pT(a)} of $${A}`, $T(A * a / 100)], [`${pT(b)} of $${B}`, $T(B * b / 100)], [`$${m} as a percentage of $${n}`, pT(m / n * 100)], [`$${B} goes up by ${pT(c)}`, $T(B * (1 + c / 100))], [`$${A} with ${pT(d)} off`, $T(A * (1 - d / 100))], [`${$T(g)} with GST added`, $T(g * 1.1)], [`The GST in a total of ${$T(t)}`, $T(t / 11)], [`${k[0]}% is $${k[1]}. 100% is`, $T(k[1] / k[0] * 100)]];
    return PIN("fl" + Object.values(z).join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const LO_ = LO, TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Shade it, and read it", "A bar and a percentage ruler. Ten or twenty parts at Sweet and Mild, then mark your own.", "30% of a $60 bar: 3 parts of $6", "How much is one part?", SAFE(wShade), { max:20 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "What is 100%?", "Before any working: what is it a percentage of?", "After 20% off, 100% is the price before", "A percentage of what?", SAFE(wWhole), { max:20 }),
    T_("C", "#c2410c", "#fff7ed", 2, "A percentage of an amount", "A table to build from 10%, 5% and 1%, and questions in words.", "35% of $80: $24 + $4 = $28", "Start from an easy one.", SAFE(wOf), { max:20 }),
    T_("D", "#0f766e", "#f0fdfa", 1, "Three ways to write it", "Fractions, decimals and percentages of the same amount.", "3/4, 0.75 and 75% of $60 are all $45", "The same part, written three ways.", SAFE(wThreeW), { max:8 }),
    T_("E", "#0369a1", "#f0f9ff", 2, "One amount as a percentage of another", "Part over whole, in the same units first. More than 100% at Spicy.", "45 min of 2 h: 45/120 = 37.5%", "The same units first.", SAFE(wPart), { max:24 }),
    T_("F", "#be185d", "#fdf2f8", 2, "Up and down", "Find the change, then add it or take it off.", "$60, up 25%: $15 more is $75", "Find the change first.", SAFE(wChg), { max:24 }),
    T_("G", "#4338ca", "#eef2ff", 1, "One multiplication", "A change, what percentage it is now, and the number to multiply by.", "15% off is 85%, so × 0.85", "What percentage is it now?", SAFE(wMult), { max:8 }),
    T_("H", "#a21caf", "#fdf4ff", 2, "Find the percentage change", "The change, out of where it started.", "$40 to $50: 10/40 is up 25%", "Out of where it started.", SAFE(wPch), { max:20 }),
    T_("I", "#15803d", "#f0fdf4", 2, "Back to 100%", "From a part to the whole, and from a new price to the old one.", "80% is $60, so 10% is $7.50 and 100% is $75", "Find an easy part, then 100%.", SAFE(wBack), { max:20 }),
    T_("J", "#0e7490", "#ecfeff", 2, "Two changes in a row", "Up and then down: where does it end up?", "up 20%, then down 20%: 1.2 × 0.8 = 0.96", "What is 100% the second time?", SAFE(wTwo), { max:12, na:LO, naWhy:"Medium and Spicy" }),
    T_("K", "#b45309", "#fffbeb", 1, "Receipts and GST", "Three receipts each time: add the GST, take it out, or work from the GST.", "$110 with GST: 11 parts, so the GST is $10", "The total is 110%.", SAFE(wGst), { max:8 }),
    T_("L", "#166534", "#f0fdf4", 1, "Profit and loss", "As a percentage of the cost, and from Mild of the selling price too.", "$40 to $50: 25% of the cost, 20% of the selling price", "Out of what?", SAFE(wPl), { max:8 }),
    T_("M", "#7c2d12", "#fff7ed", 2, "Prices and stalls", "Set a price for a profit, find what something cost, and run a stall.", "$60 is 120% of the cost, so the cost is $50", "The cost is 100%.", SAFE(wSet), { max:16 }),
    T_("N", "#7c3aed", "#f5f3ff", 2, "Compare first", "Which is more, up or down, out of what? Decide, then check.", "40% of $50 is more than 60% of $30", "A percentage of what?", SAFE(wWhat), { max:16 }),
    T_("O", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s working to put right.", "“20% off is × 0.2”", "What went wrong?", SAFE(wMis), { max:9 }),
    T_("P", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements to test with numbers of your own.", "“50% of one amount is more than 25% of another”", "Can you find one that breaks it?", SAFE(wAsn), { max:4, na:LO_, naWhy:"Medium and Spicy" }),
    T_("Q", "#334155", "#f8fafc", 1, "The percentage fan", "A page to do: slide a strip up the fan until it is 100% wide, and read any percentage of it.", "the $80 strip crosses the 25% line at $20", "Scissors.", SAFE(wFan), { max:1, off:true, tag:"scissors", tagCls:"extra" }),
    T_("R", "#a16207", "#fefce8", 2, "Make one to fit", "The answer is given. Find numbers that make it.", "a full price and a percentage off that make $45", "Try, then change one.", SAFE(wMake), { max:8, na:LO, naWhy:"Medium and Spicy", off:true, mix:true, tag:"puzzle", tagCls:"extra" }),
    T_("S", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole topic.", "35% of $60 = $21", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  TYPES.forEach(z => { const h = z.head(), x = z.ex(); z.ex = () => `<span>${FRZ(x)}</span>`; z.head = () => FRZ(h); z.desc = FRZ(z.desc); });
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMNOPRS".split("").some(onT)) return "";
    const part = "ABCDE".split("").some(onT), chg = "FGHIJ".split("").some(onT), gst = "KLMN".split("").some(onT);
    if(chg && !part) return exS(picS(backP(80, 60, "$", { g:20, ch:1 }), .17), "after 20% off, a jacket costs $60. What did it cost before?", [["100%", "the price before", "20% came off, so $60 is 80%"], ["20%", "$60 ÷ 4 = $15", "80% is 4 parts of 20%"], ["So", "5 × $15 = $75", "100% is 5 parts"], ["Check", "$75 × 0.8 = $60", ""]]);
    if(gst && !part) return exS(picS(gstP(88, { b:"?" }), .17), "a football costs $88 with GST. How much is the GST?", [["100%", "the price before GST", "so $88 is 110%"], ["Parts", "110% is 11 parts of 10%", ""], ["GST", "$88 ÷ 11 = $8", "one part"], ["Before", "$88 − $8 = $80", ""]]);
    return exS(picS(ofP(35, 80, "$", { cuts:10 }), .17), "35% of $80", [["100%", "$80", ""], ["10%", "$80 ÷ 10 = $8", "so 30% is $24"], ["5%", "half of $8 is $4", ""], ["So", "$24 + $4 = $28", "0.35 × 80 = 28"]]);
  }
  startPage({ title:"Working with Percentages", paper:"Working with Percentages", code:() => "Stage 4 · MA4\u2011FRC\u2011C\u201101",
    types:TYPES, levels:LV_(["bars to shade, a box or a table for every step", "build from 10% and 5%, the same units first", "work back, and use a calculator", "one number for two changes, and explain why"]), example,
    yourTurn:turnQ([["AC", "Write a percentage of an amount that comes to exactly $18."], ["B", "Write a question where 100% is not one of the numbers in it."], ["D", "Write one part of $40 in three ways: a fraction, a decimal and a percentage."], ["E", "Find something you did today for less than an hour. What percentage of the day was it?"], ["FG", "Write a price and a percentage off. What one number do you multiply by?"], ["H", "Write two prices so that the change is exactly 25%."], ["IJ", "A price goes up by 25%. What takes it back to the start? Show how you know."], ["K", "Find a price you know. How much of it is GST?"], ["LMN", "Write a cost and a selling price with a profit of 50% of the cost."]], ["Which question did you check by estimating first? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
