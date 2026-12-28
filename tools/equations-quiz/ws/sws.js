  /* =====================================================================
     STORIES, FORMULAS AND SQUARES (tools/equations-quiz/ws/sws.js): the
     sections and their questions. Stories (A to E): a bar, an equation,
     the working, then what was asked. Formulas (F to I). x² = c (J to O):
     squares drawn on a number line, two answers, one or none, closing in,
     exact and rounded, ax² = c, and formulas with squares. S is a page of
     story, bar, equation and answer cards to cut out and match. The
     quizzes' own questions come through ratios-quiz's ws/rcom.js.
     ===================================================================== */
  const { nT } = WE, INKS = "#111827", GRYS = "#e5e7eb", inkP = h => String(h || "").replace(/#(ede9fe|dbeafe)/g, "#ffffff").replace(/#(7c3aed|2563eb|64748b|5b21b6|1e3a8a|0f172a)/g, INKS).replace(/#e2e8f0/g, GRYS), asI = f => l => { const it = f(l); if(it && it.pic) it.pic = inkP(it.pic); return it; };
  /* ---------- a bar in black ink. o.lab false: no words in the boxes · o.cut false: two rows that aren't cut yet · o.ans the words are answers ---------- */
  function barI(M, o){
    o = o || {}; const W = o.w || 560, H = o.h || 48, cp = o.cap || ["", ""], L = M.len, s = (W - 6) / L, c1 = cp[0] ? 21 : 2, yB = c1 + H + 7, HH = yB + H + (cp[1] ? 23 : 3), col = o.ans ? KOK : INKS; let h = ""; const cw = (t, y) => t ? `<text x="4" y="${y}" font-size="16" fill="${INKS}" style="font-family:var(--uiFont, Inter), sans-serif;font-weight:600">${esc(plainT(t))}</text>` : ""; h += cw(cp[0], 14) + cw(cp[1], HH - 5);
    [["T", c1], ["B", yB]].forEach(([r, y]) => { if(o.cut === false){ h += `<rect x="3" y="${y}" width="${W - 6}" height="${H}" rx="5" fill="#fff" stroke="${INKS}" stroke-width="2.2"/>`; return; } let x = 3; M[r].forEach(p => { const w = p.v * s, l = brT(p.lab), f = Math.min(l.it ? 24 : 21, (w - 4) / Math.max(1, chW(l.s, 1))); h += `<rect x="${f1n(x)}" y="${y}" width="${f1n(w)}" height="${H}" rx="4" fill="${p.c === "x" ? "#fff" : GRYS}" stroke="${INKS}" stroke-width="2"/>`; if(o.lab !== false) h += `<text x="${f1n(x + w / 2)}" y="${f1n(y + H / 2 + f * .35)}" font-size="${f1n(f)}" text-anchor="middle" fill="${col}"${l.it ? ' font-style="italic"' : ""}>${esc(l.s)}</text>`; x += w; }); });
    return `<svg class="pcPic fqP brI" viewBox="0 0 ${W} ${f1n(HH)}" role="img" aria-label="${o.lab === false || o.cut === false ? "A bar model to fill in: two rows of the same length" : "A bar model"}">${h}</svg>`;
  }
  /* a story whose boxes are all wide enough to write in */
  const okBar = (Z, m) => { const M = rowsZ(Z); return !!M && M.T.length < 9 && M.B.length < 9 && M.T.concat(M.B).every(p => p.v / M.len >= (m || .085)); };
  const stQ = (used, sig, level, ok) => uq(used, () => { const q = wq(2, level, z => { const Z = ZQ(z); return okBar(Z) && (!ok || ok(Z)); }); return q; }, q => sig + JSON.stringify([q.k, q.ctx, q.n]));
  const EQL = (h, key, lab) => row(WD0(lab || "Equation:"), key ? gK(h) : LNF("wm"));

  /* ---------- lines of working, = under =. R = [{ l, r, m }]: l and r as they are written, lb and rb: that side has the letter, so it is given at Sweet. hid: the first line is written above ---------- */
  const PLB = t => `<span class="plP">${t || ""}</span>`, tdW = (l, r) => `<span class="wfl">${l}</span><span class="wfe">=</span><span class="wfr">${r}</span>`, tdP = (a, b) => `<span class="wfl pw">${a}</span><i></i><span class="wfr pw">${b}</span>`, WBX = () => `<span class="bx wb"></span>`, opW = m => `${stripT(m).trim()[0]} <span class="pLn"></span>`;
  function WFX(R, L, key, hid){
    let h = ""; if(!key && L >= 3) return wls(R.length);
    R.forEach((z, i) => {
      if(!i && hid && !key) h += ""; else if(!i && z.giv) h += tdW(z.l, z.r); else if(key) h += tdW(gK(z.l), gK(z.r)); else if(L === 0) h += tdW(z.lb ? z.l : WBX(), z.rb ? z.r : WBX()); else if(L <= 1) h += tdW(WBX(), WBX()); else h += tdW('<span class="wLn"></span>', '<span class="wLn"></span>');
      if(z.m) h += key ? tdP(`<b class="gK">${PLB(z.m)}</b>`, `<b class="gK">${PLB(z.m)}</b>`) : L === 0 ? tdP(PLB(opW(z.m)), PLB(opW(z.m))) : L <= 1 ? tdP(PLB(), PLB()) : '<span class="wfg"></span>';
    });
    return `<div class="wfP ind l${key ? 9 : Math.min(3, L)}">${h}</div>`;
  }
  const rowsX = (s, c) => solveS(s).map(z => { const f = t => c ? t.replace(/x/g, c) : t; return { l:exH0(f(z[0])), r:exH0(f(z[1])), lb:/x/.test(z[0]), rb:/x/.test(z[1]), m:c ? z[2].replace(/<i class="lv">x<\/i>/g, `<i class="lv">${c}</i>`) : z[2] }; });
  const unitL = (un, a, key) => { const [p, t] = unitT(un); return `<div class="stp ind">${WD0("Answer:")}<span class="nwf">${p}${key ? gK(plainT(un(a)).replace(p, "").replace(t, "")) : LNF("s")}${t}</span></div>`; };

  /* ---------- A: what does x stand for? ---------- */
  const wLetS = oneR({ sweet:[sfLet, asR(sfMean, "mild")], mild:[sfLet, sfMean], medium:[sfLet, sfMean], spicy:[sfLet, sfMean] }, "A");
  /* ---------- B: story, bar, equation ---------- */
  function wBarS(level, i, o, used){
    const q = stQ(used, "B", level), Z = ZQ(q), M = rowsZ(Z), P = x => picS(barI(M, Object.assign({ cap:Z.caps }, x)), .172, 104);
    return PRQ("ba" + JSON.stringify([q.k, q.ctx, q.n]), { full:true, cc:"wsBar", ask:L => `${stT(Z)} ${letS(Z)} ${L === 0 ? "Write what each box is worth. Then write the equation." : L === 1 ? "Cut each row into boxes, and write what each one is worth. Then write the equation." : "Draw the bar: two rows of the same length, for two ways to say one amount. Then write the equation."}`,
      fig:L => L === 0 ? P({ lab:false }) : L === 1 ? P({ cut:false }) : L === 2 ? picS(barI(M, { cut:false }), .172, 104) : `<div class="drawBox sb ind" style="width:100mm;height:calc(24mm * var(--fs))"></div>`, figKey:() => P({ ans:true }), steps:(L, key) => EQL(EQ(Z.s), key), why:barW(Z) });
  }
  /* ---------- C: which equation, which sentence? ---------- */
  const wEqS = oneR({ sweet:[sfEq, asI(sfBE)], mild:[sfEq, asI(sfBE), sfGap], medium:[sfGap, asI(sfBE), sfEq], spicy:[asR(sfGap, "medium"), asI(sfBE), sfEq] }, "C");
  /* ---------- D: the whole story ---------- */
  function wStoryS(level, i, o, used){
    const li = li_(level), q = stQ(used, "D", level, Z => { const P = WE.pathB(Z.L); return P.length <= 3 && !P.some(p => p.m[0] === "w"); }), Z = ZQ(q), M = rowsZ(Z), R = rowsX(Z.s), P = x => picS(barI(M, Object.assign({ cap:Z.caps, w:li < 2 ? 520 : 440 }, x)), .172, li < 2 ? 90 : HALFW);
    return PRQ("st" + JSON.stringify([q.k, q.ctx, q.n, q.q2 || ""]), { full:li < 2, cc:"wsStory", ask:`${stT(Z)} <b>${Z.ask}</b> ${letS(Z)}`, fig:L => L === 0 ? P({ lab:false }) : L === 1 ? P({ cut:false }) : "", figKey:L => L <= 1 ? P({ ans:true }) : "", steps:(L, key) => (key ? "" : EQL("", false)) + WFX(R, L, key, true) + unitL(Z.un, Z.ans, key), why:chkZ(Z) });
  }
  /* ---------- E: what was asked? ---------- */
  function wAskS(level, i, o, used){ let last = null; const c = f => l => (last = f(l)), q = rq(used, ({ sweet:[asR(sfAskQ, "mild")], mild:[sfAskQ], medium:[sfAskQ], spicy:[sfAskQ, sfAns] }[level]).map(c), level, "E"), s = last.steps[0]; q.steps = (L, key) => (key ? "" : wls(s.fields[0].slips.length && /The equation is/.test(last.q) ? 1 : 3)) + `<div class="stp ind">${WD0("Answer:")}<span class="nwf">${s.tpl.replace("@0@", key ? gK(/\$/.test(s.tpl) && !isInt(s.fields[0].ans) ? s.fields[0].ans.toFixed(2) : vs(s.fields[0].ans)) : LNF("s"))}</span></div>`; return q; }

  /* ---------- F: which formula, which numbers? ---------- */
  const wWhichF = oneR({ sweet:[sfForm, sfIn], mild:[sfIn, asR(sfForm, "sweet")], medium:[sfIn, sfForm], spicy:[sfInT, sfForm] }, "F");
  /* ---------- G: work it out, or solve it? ---------- */
  const wKnowF = oneR({ sweet:[asR(sfKnow, "mild")], mild:[sfKnow], medium:[sfKnow], spicy:[asR(sfKnow, "medium")] }, "G", { full:true });
  /* ---------- H: into the formula, and solve it ---------- */
  function wInF(level, i, o, used){
    const li = li_(level), q = uq(used, () => fq(level, (z, F, V, c) => c !== F.sj && (level !== "sweet" || !F.cost)), z => "H" + JSON.stringify([z.f, z.V, z.unk])), F = FOR[q.f], V = q.V, c = q.unk, ln = F.ln(V, c), R = rowsX(ln, c), sub = F.sub(V, c), same = ln.replace(/x/g, c) === sub.replace(/ × /g, ""), un = v => WE.uV(F, c, v), nums = Object.keys(V).filter(z => z !== c).map(z => nT(V[z]));
    /* the numbers are gaps at Sweet and Mild */
    const gap = mF(sub, c).replace(/\d+(?:\.\d+)?/g, m => nums.includes(m) ? BX("n1") : m), it = { eng:"we", mq:q, start:"fo", steps:[{}] };
    return PRQ("in" + q.f + JSON.stringify(V) + c, { full:li < 2, cc:"wsForm", ask:`${mF(fV(F, V), "")}. ${fTx(F, V, c)}`, fig:L => L >= 2 ? "" : SCN(it, "fo", { W:380, H:F.cost ? 190 : 250, maxW:66 }), figKey:L => L >= 2 ? "" : SCN(it, "fo", { W:380, H:F.cost ? 190 : 250, maxW:66 }), steps:(L, key) => (key ? row(WD0("Numbers in:"), gK(mF(sub, c))) : L <= 1 ? row(WD0("Numbers in:"), `<span class="nwf">${gap}</span>`) : EQL("", false, "Numbers in:")) + WFX(R, L, key, same) + unitL(un, V[c], key), why:"" });
  }
  /* ---------- I: does the answer fit? ---------- */
  const wFitS = oneR({ sweet:[sfFit, sfCan], mild:[sfFit, sfCan], medium:[sfFit, sfCan], spicy:[sfFit, sfCan] }, "I", { full:true });

  /* ---------- a number line with room for squares over it. S = [[x, colour], …] squares that are drawn; rows: how tall, in units; half: lines between the units as well ---------- */
  function SQL(R, rows, S, o){
    o = o || {}; const U = 40, X = v => 12 + (v + R) * U, W = 2 * R * U + 24, y0 = rows * U + 8, H = y0 + 34; let d = "", h = ""; const st = o.half ? .5 : 1; for(let v = -R; v <= R + 1e-9; v += st) d += `M${X(v)} 8V${y0}`; for(let v = 0; v <= rows + 1e-9; v += st) d += `M${X(-R)} ${y0 - v * U}H${X(R)}`; h += `<path d="${d}" stroke="#c3cad5" stroke-width="1.1" fill="none"/>`;
    S.forEach(([x, c, t]) => { const a = Math.abs(x) * U, x1 = x < 0 ? X(x) : X(0); h += `<rect x="${f1n(x1)}" y="${f1n(y0 - a)}" width="${f1n(a)}" height="${f1n(a)}" fill="${c === KOK ? "#dcfce7" : GRYS}" fill-opacity=".75" stroke="${c || INKS}" stroke-width="2.8"/>`; if(t) h += `<text x="${f1n(x1 + a / 2)}" y="${f1n(y0 - a / 2 + 7)}" font-size="20" text-anchor="middle" fill="${c || INKS}">${t}</text>`; });
    h += `<path d="M${X(-R) - 8} ${y0}H${X(R) + 8}" stroke="${INKS}" stroke-width="2.6"/>`; for(let v = -R; v <= R; v++) h += `<path d="M${X(v)} ${y0 - 5}V${y0 + 5}" stroke="${INKS}" stroke-width="2"/><text x="${X(v)}" y="${y0 + 25}" font-size="17" text-anchor="middle" fill="${INKS}">${v < 0 ? MINUS + -v : v}</text>`; S.forEach(([x, c]) => { h += `<ellipse cx="${f1n(X(x))}" cy="${y0}" rx="6" ry="6" fill="${c || INKS}"/>`; });
    return `<svg class="pcPic fqP brI" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.al || "A number line with a grid above it"}">${h}</svg>`;
  }
  /* ---------- J: squares on the line ---------- */
  function wSqLine(level, i, o, used){
    const li = li_(level); if(li < 2 && i % 3 === 0){ const z = uq(used, () => { const d = li ? pick([1.5, 2.5, 3, 4]) : rnd(2, 4); return { x:half(.75) ? -d : d, d }; }, y => "J" + y.x), a = r6(z.d * z.d), P = () => picS(SQL(5, 5, [[z.x, INKS]], { half:!isInt(z.d), al:`A square on a number line, between 0 and ${z.x}` }), .172, HALFW); return PRQ("sa" + z.x, { ask:`The square stands between 0 and ${LX()}.`, fig:P, figKey:P, steps:(L, key) => row(`<span class="nwf">${LX()} = ${key ? gK(vs(z.x)) : LNF("xs")}</span>`, `<span class="nwf">${X2()} = ${key ? gK(vs(a)) : LNF("xs")}</span>`) + row(WD0("The other place with the same area:"), `<span class="nwf">${LX()} = ${key ? gK(vs(-z.x)) : LNF("xs")}</span>`), why:"" }); }
    const c = uq(used, () => pick(li === 0 ? [4, 9, 16] : li === 1 ? [1, 4, 9, 16] : li === 2 ? [2.25, 6.25, 12.25, .25] : [2, 5, 8, 10, 13]), y => "J" + y), r = Math.sqrt(c), pf = isEx(c), RR = li < 2 ? 5 : 4; return PRQ("sq" + c, { ask:`Draw ${li < 2 ? "both" : "every"} ${li < 2 ? "squares" : "square"} with an area of ${vs(c)} that ${li < 2 ? "stand" : "stands"} on the line with a corner at 0.${pf ? "" : " Draw them as well as you can."} Then solve ${sqIs(c)}.${pf ? "" : " Write the exact answers."}`,
      fig:() => picS(SQL(RR, RR, [], { half:li === 2 }), .172, HALFW), figKey:() => picS(SQL(RR, RR, [[-r, KOK, vs(c)], [r, KOK, vs(c)]], { half:li === 2 }), .172, HALFW), steps:(L, key) => TWOX(c, L, key), why:"" });
  }
  /* two answers to write */
  const TWOX = (k, L, key, l) => key ? row(gK(bothQ(k, l))) : L <= 1 ? row(`<span class="nwf">${LX(l)} = ${LNF("xs")}</span>`, WD0("or"), `<span class="nwf">${LX(l)} = ${LNF("xs")}</span>`) : row(WD0("Answers:"), LNF("wm"));
  /* ---------- K: two answers, one or none ---------- */
  function wTwoS(level, i, o, used){
    const li = li_(level), z = uq(used, () => { const S = shuffle(pfs(1, li ? 12 : 10)), p = li === 0 ? [S[0], S[1], S[2], 0].map(c => [1, c]) : li === 1 ? [S[0], S[1], 0, -pick([4, 9, 16, 25])].map(c => [1, c]) : li === 2 ? [pick([.25, 2.25, 6.25, 12.25]), S[0], -pick([1, 9, 16]), pick([.04, .09, .36, .49])].map(c => [1, c]) : (a => [[a, a * pick([4, 9, 16, 25, 36])], [-1, -pick([1, 9, 25, 36, 49, 64])], [pick([3, 5, 6, 7]), 0], [a + 1, -(a + 1) * pick([1, 4, 9])]])(rnd(2, 4)); return shuffle(p); }, y => "K" + JSON.stringify(y));
    return PRQ("tw" + JSON.stringify(z), { ask:li === 0 ? "Write every answer. One of these has only one." : `Write every answer. If there isn’t one, write “none”.`, steps:(L, key) => PARTS(z.map(([a, c]) => [HQ(`${a === 1 ? "" : a === -1 ? MINUS : a}x^2 = ${nS(c)}`), c / a < 0 ? "none" : bothQ(r6(c / a)), "m"]), key, true), why:z.some(y => y[1] / y[0] < 0) ? "A square is never less than 0, so some have no answer." : "" });
  }
  /* ---------- L: closing in ---------- */
  function wCloseS(level, i, o, used){
    const li = li_(level), z = uq(used, () => { const c = pick(npf(li ? 5 : 3, li ? 90 : 50)), r = Math.sqrt(c), n = Math.floor(r), t = r6(Math.floor(r * 10) / 10), h = r6(t + .05); return absI(r - h) < .004 || isInt(t) || r6(t + .1) === n + 1 ? null : { c, r, n, t, h }; }, y => "L" + y.c), { c, r, n, t, h } = z, g = r < h ? t : r6(t + .1), tb = (V, gv, key) => TQF([LX(), X2()], V.map(v => [vs(v), gv.includes(v) ? vs(sqA(v)) : { a:vs(sqA(v)) }]), key, "xT");
    const btw = (a, b, key, d) => row(WD0(`So ${LX()} is between`), key ? gK(a.toFixed(d)) : LNF("xs"), WD0("and"), key ? gK(b.toFixed(d)) : LNF("xs"));
    if(li === 0) return PRQ("cl" + c, { ask:`${sqIs(c)}, and ${LX()} is more than 0. Fill in the squares, and close in on ${LX()}.`, steps:(L, key) => tb([n - 1, n, n + 1, n + 2].filter(v => v > 0), [], key) + btw(n, n + 1, key, 0) + row(WD0("Which is it nearer?"), key ? gK(String(r - n < .5 ? n : n + 1)) : LNF("xs")), why:`${sqW(n)} is too small, and ${sqW(n + 1)} is too big.${absI(r - n - .5) < .05 ? "" : ` ${c} is nearer to ${r - n < .5 ? n * n : (n + 1) * (n + 1)}.`}` });
    const V = [r6(t - .1), t, r6(t + .1), r6(t + .2)].filter(v => v > n - 1e-9 && v < n + 1 + 1e-9);
    return PRQ("cl" + c, { ask:`${sqIs(c)}, and ${LX()} is more than 0. Close in on it, without the √ key.`, steps:(L, key) => btw(n, n + 1, key, 0).replace("So ", "") + tb(V, L <= 1 ? [V[0], V[V.length - 1]] : [], key) + btw(t, r6(t + .1), key, 1) + (L <= 2 ? row(WD0(`Halfway: ${sqW(h)}.`)) : row(WD0("Halfway:"), `<span class="nwf">${HQ(`${nS(h)}^2`)} = ${key ? gK(nS(sqA(h))) : LNF("s")}</span>`)) + row(`<span class="nwf">${HQ("x ≈")} ${key ? gK(g.toFixed(1)) : LNF("xs")}</span>`, WD0("to 1 decimal place")), why:`${nS(sqA(h))} is ${sqA(h) > c ? "more" : "less"} than ${c}, so halfway is too ${sqA(h) > c ? "big" : "small"}.` });
  }
  /* ---------- M: exact, and rounded ---------- */
  function wExactS(level, i, o, used){
    const sp = li_(level) > 2, z = uq(used, () => { const k = pick(npf(2, sp ? 40 : 150)), a = sp ? rnd(2, 6) : 1, v = Math.sqrt(k).toFixed(2); return { k, a, v }; }, y => "M" + y.k); return PRQ("ex" + z.a + "|" + z.k, { ask:`Solve ${HQ(`${z.a > 1 ? z.a : ""}x^2 = ${z.a * z.k}`)}. Use a calculator for the rounded answers.`, steps:(L, key) => (z.a > 1 ? row(`<span class="nwf">${X2()} = ${key ? gK(String(z.k)) : LNF("xs")}</span>`) : "") + row(WD0("Exact:"), key ? gK(bothQ(z.k)) : LNF("wm")) + row(WD0("To 2 decimal places:"), key ? gK(`${HQ(`x ≈ ${z.v}`)} or ${HQ(`x ≈ ${MINUS}${z.v}`)}`) : LNF("wm")), why:"" });
  }
  /* ---------- N: ax² = c ---------- */
  function wShareS(level, i, o, used){
    const li = li_(level), z = uq(used, () => axQ(level), y => "N" + y.l + y.c), k = z.k, R = [{ l:HQ(z.l), r:HQ(nS(z.c)), lb:1, rb:0, m:z.mv, giv:1 }, { l:X2(), r:HQ(nS(k)), lb:1, rb:0 }], P = () => z.d ? picS(inkP(TWB.miniC("part", z.a, 210, 96)).replace("<svg ", '<svg class="pcPic fqP brI" '), .172, 40) : picS(inkP(TWB.miniC("sqs", z.a, 64 * z.a + 16, 90)).replace("<svg ", '<svg class="pcPic fqP brI" '), .172, HALFW);
    return PRQ("ax" + z.l + z.c, { ask:`Solve ${z.eq}.${isEx(k) ? "" : " Write the exact answers, with\u00a0√."}`, fig:li < 1 && !z.d && z.a > 1 ? P : "", figKey:li < 1 && !z.d && z.a > 1 ? P : null, steps:(L, key) => (!key && L >= 3 ? wls(2) : WFX(R, L, key)) + TWOX(k, L, key), why:"" });
  }
  /* ---------- O: squares in formulas ---------- */
  function wSqForm(level, i, o, used){
    const li = li_(level), l = LVE[level], q = uq(used, () => { const y = TWB.mk4(l); return y && y.f !== "num" && TWB.solve4(y).k > 0 ? Object.assign({ tab:4, l:level === "spicy" ? "med" : l }, y) : null; }, y => "O" + JSON.stringify([y.f, y.V])), S = TWB.solve4(q), T = TWB.derive(q), k = S.k, lt = S.l, ex = !S.ks && isEx(k), R = S.L.map((y, j) => ({ l:HQ(y[0], lt), r:HQ(y[1], lt), lb:y[0].includes(lt), rb:y[1].includes(lt), m:y[2] })), a = ex ? nS(rV(k)) : Math.sqrt(k).toFixed(2), kH = S.ks ? HQ(`√{${S.ks}}`) : rtH(k), it = { eng:"tw", mq:q, start:"in", steps:[{}] };
    return PRQ("sf" + q.f + JSON.stringify(q.V), { full:li < 2, cc:"wsForm", ask:`${HQ(FQN[q.f], "~")}. ${T.st} ${T.ask}${ex ? "" : " Round to 2 decimal places."}`, fig:L => L >= 3 ? "" : SCN(it, "in", { W:340, H:220, maxW:li < 2 ? 60 : 52 }), figKey:L => L >= 3 ? "" : SCN(it, "in", { W:340, H:220, maxW:li < 2 ? 60 : 52 }), steps:(L, key) => (key ? "" : row(WD0("Put the numbers in, then solve it:"))) + WFX(R, L, key) + (key ? row(gK(`${HQ(`${lt} = `, lt)}${kH}`), WD0(`(${HQ(`${lt} = ${MINUS}`, lt)}${kH} doesn’t fit: it is less than 0)`)) : "") + `<div class="stp ind">${WD0("Answer:")}<span class="nwf">${key ? gK(a) : LNF("s")} ${T.un}</span></div>`, why:"" });
  }

  /* ---------- P: spot the mistake · Q: make one ---------- */
  const wMisS = oneR({ sweet:[sfMis, sqMis], mild:[sfMis, sqMis], medium:[sfMis, sqMis], spicy:[sfMis, sqMis, sfAsn, sqAsn] }, "P", { full:true });
  /* a bar, and a story to write for it */
  function wOwn(level, used){
    const q = tryQ(() => WE.mkSt(pick(["once", "each"])), z => { const Z = ZQ(z); return isInt(Z.v) && okBar(Z) && z.ctx !== "number"; }), Z = ZQ(q), M = WE.rowsL(Z.L, { u:v => vs(v) }); return PRQ("own" + Z.s, { full:true, ask:`Write a story that this bar fits. Say what ${LX()} is. Then write its equation, and solve it.`, fig:() => picS(barI(M, {}), .172, 92), figKey:() => picS(barI(M, {}), .172, 92), steps:(L, key) => key ? row(gK(EQ(Z.s)), gK(XV(Z.v))) + `<div class="keyWhy ind">One story: ${stT(Z)}</div>` : wls(3) + EQL("", false) + row(`<span class="nwf">${LX()} = ${LNF("xs")}</span>`), why:"" });
  }
  const wMakeS = (level, i, o, used) => { const li = li_(level); if(i % 2 === 0) return wOwn(level, used); return li < 2 ? rq(used, [asR(sfMake, "medium")], level, "Q", { full:true, n:1 }) : rq(used, [asR(sqMake, "medium"), sfMake, sqMake], level, "Q", { full:true, n:1 }); };
  /* ---------- R: fluency ---------- */
  function wFluS(level, i, o, used){
    const li = li_(level), S = uq(used, () => { const P = shuffle(pfs(1, li ? 13 : 10)), N = shuffle(npf(2, 60)), a = () => rnd(2, 6), mk = (n, k) => [n, r6(n * k), k]; return li === 0 ? P.slice(0, 6).map(c => mk(1, c)).concat([mk(2, P[6]), mk(3, P[7])]) : li === 1 ? P.slice(0, 4).map(c => mk(1, c)).concat(P.slice(4, 8).map(c => mk(a(), c))) : P.slice(0, 2).map(c => mk(a(), c)).concat(N.slice(0, 3).map(c => mk(1, c)), N.slice(3, 6).map(c => mk(a(), c))); }, y => "R" + JSON.stringify(y));
    return PRQ("fl" + JSON.stringify(S), { full:true, cc:"wsFlu", ask:`Solve each one. Write both answers.${li > 1 ? " Leave √ in an answer that isn’t a whole number." : ""}`, steps:(L, key) => PARTS(S.map(([n, c, k]) => [HQ(`${n === 1 ? "" : n}x^2 = ${nS(c)}`), bothQ(k), "m"]), key), why:"" });
  }
  /* ---------- S: cards to cut out and match ---------- */
  function wCards(level, i, o, used){
    const pr = (a, b, lv) => tryQ(() => { const z = WE.mkPair(lv); return z && z.k1 === a && z.k2 === b ? z : null; }, z => z.ctx !== "number" && [z.k1, z.k2].every(k => { const Z = WE.getS(k, z.ctx, z.n); return okBar(Z, .085) && isInt(r6(Z.v * 2)); }), 4000), p1 = pr("once", "each", "mild"), p2 = pr("less", "eless", "med"); if(!p1 || !p2) return null; const S = shuffle([WE.getS("once", p1.ctx, p1.n), WE.getS("each", p1.ctx, p1.n), WE.getS("less", p2.ctx, p2.n), WE.getS("eless", p2.ctx, p2.n)]); if(new Set(S.map(z => z.v)).size < 4) return wCards(level, i, o, used);
    const ord = () => shuffle([0, 1, 2, 3]), B = ord(), E = ord(), A = ord(), card1 = (n, h, c) => `<span class="cuC cdS ${c || ""}"><b class="cdN">${n}</b>${h}</span>`, bar = Z => picS(barI(WE.rowsL(Z.L, { u:Z.u }), { w:226, h:44 }), .172, 38), G = `<div class="cuG cdG">${[0, 1, 2, 3].map(r => card1(r + 1, `<span class="cdT">${stT(S[r])} ${Z0(S[r])}</span>`, "st") + card1("ABCD"[r], bar(S[B[r]])) + card1("PQRS"[r], `<span class="cdE">${EQ(S[E[r]].s)}</span>`) + card1("WXYZ"[r], `<span class="cdE">${XV(S[A[r]].v)}</span>`)).join("")}</div>`;
    return PRQ("cards" + S.map(z => z.s).join(), { full:true, cc:"wsCut", ask:"Cut out the cards and shuffle them. Match each story with its bar, its equation and its answer. Two of the stories have the same numbers, and so do the other two. What makes their answers different?", fig:() => G, figKey:() => "", steps:(L, key) => key ? S.map((z, r) => row(gK(`${r + 1}: ${"ABCD"[B.indexOf(r)]}, ${"PQRS"[E.indexOf(r)]}, ${"WXYZ"[A.indexOf(r)]}`), WD0(`${EQ(z.s)}, ${XV(z.v)}`))).join("") : `<div class="stp ind">${WD0("The answers are different because")}</div>` + wls(2), why:"An amount that is there once and an amount that goes with every one aren’t the same in total. So a different amount is left for the boxes of x." });
  }
  const Z0 = Z => letS(Z);

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "What does x stand for?", "Choose what the letter is, or what 3x means in the story.", "x is the price of a ticket, not the ticket", "Is it a number?", SAFE(wLetS), { max:12 }),
    T_("B", "#6d28d9", "#faf5ff", 1, "Story, bar, equation", "Label a bar, cut one up, or draw it. Then write the equation.", "3 tickets and $6 are the $48: 3x + 6 = 48", "Which two amounts are the same?", SAFE(wBarS), { max:12 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Which equation? Which sentence?", "Match a story, a bar and an equation.", "$6 once: 3x + 6. $6 each: 3(x + 6)", "Is it there once, or every time?", SAFE(wEqS), { max:14 }),
    T_("D", "#b45309", "#fffbeb", 1, "Write it, solve it, answer it", "The whole story, with a bar and working that fade.", "3x + 6 = 48, so x = 14: $14", "Did you answer what was asked?", SAFE(wStoryS), { max:14 }),
    T_("E", "#be185d", "#fdf2f8", 2, "Is x the answer?", "x is found. The question may ask for something else.", "Ava has x. How many does Ben have?", "Read the question again.", SAFE(wAskS), { max:12 }),
    T_("F", "#0369a1", "#f0f9ff", 2, "Which formula, which numbers?", "Choose the formula, or the line with the numbers in the right places.", "A = lw with A = 40, l = 8: 40 = 8w", "Which letter is each number?", SAFE(wWhichF), { max:12 }),
    T_("G", "#a16207", "#fefce8", 1, "Work it out, or solve it?", "Is the letter you don’t know by itself?", "P = 2l + 2w: solve it if you know P", "Look for the letter you don’t know.", SAFE(wKnowF), { max:8 }),
    T_("H", "#15803d", "#f0fdf4", 1, "Into a formula", "Put the numbers in, then solve it, with its unit.", "30 = 18 + 2w, so w = 6: 6 m", "Which letter don’t you know?", SAFE(wInF), { max:14 }),
    T_("I", "#7c2d12", "#fff7ed", 1, "Does the answer fit?", "4.5 buses, −6 people, 2.5 hours: what the story says about the answer.", "4.5 buses means 5", "Could there be that many?", SAFE(wFitS), { max:12 }),
    T_("J", "#7c3aed", "#f5f3ff", 2, "Squares on the number line", "Draw the squares, and read both answers.", "area 9: sides at 3 and −3", "How far is it from 0?", SAFE(wSqLine), { max:8 }),
    T_("K", "#4338ca", "#eef2ff", 2, "Two answers, one or none", "Four to solve. At Spicy there is a number in front.", "x² = 25: 5 or −5", "Look on both sides of 0.", SAFE(wTwoS), { max:12 }),
    T_("L", "#0e7490", "#ecfeff", 2, "Closing in", "Between which whole numbers, then to 1 decimal place, by squaring.", "4² = 16 and 5² = 25, so √20 is between 4 and 5", "Too small, or too big?", SAFE(wCloseS), { max:12 }),
    T_("M", "#1e40af", "#eff6ff", 2, "Exact, and rounded", "With √ first, then 2 decimal places from a calculator.", "√20 is exact, 4.47 is about right", "Which one is exact?", SAFE(wExactS), { max:14, na:LO, naWhy:"Medium and Spicy" }),
    T_("N", "#166534", "#f0fdf4", 2, "Share first: ax² = c", "Get x² by itself, then two answers.", "3x² = 48, x² = 16, x = 4 or −4", "What is squared?", SAFE(wShareS), { max:16 }),
    T_("O", "#c2410c", "#fff7ed", 1, "Squares in formulas", "Squares, cubes, circles and right-angled triangles. Which answer fits?", "A = s², 36 = s², so s = 6 m", "Can a length be less than 0?", SAFE(wSqForm), { max:12 }),
    T_("P", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right. At Spicy: always, sometimes or never.", "“x² = 36, so x = 18”", "What went wrong?", SAFE(wMisS), { max:10 }),
    T_("Q", "#334155", "#f8fafc", 1, "Make one to fit", "A story for a bar, a story to finish, or an equation with the answers you are given.", "3x² = 48 has the answers 4 and −4", "Start from the answer.", SAFE(wMakeS), { max:5 }),
    T_("R", "#475569", "#f8fafc", 1, "Fluency: x² = c", "Eight equations to solve.", "x² = 81: 9 or −9", "Quick ones.", SAFE(wFluS), { max:12, off:true, tag:"extra", tagCls:"extra" }),
    T_("S", "#334155", "#f8fafc", 1, "Cards to cut out and match", "A page to do: four stories, four bars, four equations and four answers.", "once or every time?", "What is the same? What is different?", SAFE(wCards), { max:1, off:true, tag:"scissors", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQR".split("").filter(onT); if(!S.length) return ""; const st = S.some(k => "ABCDE".includes(k)), fo = S.some(k => "FGHI".includes(k)), sq = S.some(k => "JKLMNOR".includes(k));
    if(st || !fo && !sq){ const Z = WE.getS("once", "movies", { a:3, b:6, c:48 }); return exS(picS(barI(rowsZ(Z), { cap:Z.caps, w:400 }), .16, 64), "three friends each buy a ticket, and share one $6 box of popcorn. They pay $48. What is a ticket?", [["Let", LX(), "be the price of a ticket, in dollars"], ["Equation", EQ("3x + 6 = 48"), "two ways to say what they pay"], ["Solve", `${EQ("3x = 42")}, so ${XV(14)}`, `${MINUS} 6, then ÷ 3`], ["Check", "3 × 14 + 6 = 48", "a ticket is $14"]]); }
    if(fo && !sq) return exS("", `${mF("P = 2l + 2w", "")}. A rectangle is 9 m long, and its perimeter is 30 m. How wide is it?`, [["Numbers in", mF("30 = 2 × 9 + 2w", "w"), `${mF("w", "w")} is what we don’t know`], ["Tidy", mF("30 = 18 + 2w", "w"), ""], ["Solve", `${mF("12 = 2w", "w")}, so ${XV(6, "w")}`, `${MINUS} 18, then ÷ 2`], ["Answer", "6 m", "a length, so metres"]]);
    return exS(picS(SQL(5, 4, [[-4, INKS, "16"], [4, INKS, "16"]]), .13, 58), `solve ${HQ("3x^2 = 48")}`, [["Share", sqIs(16), "÷ 3 on both sides: one square is 16"], ["Two ways", bothQ(16), "both are 4 from 0"], ["Check", HQ("3 × 4^2 = 48"), `and ${HQ("3 × (−4)^2 = 48")}`]]);
  }
  startPage({ title:"Equations: Stories, Formulas and Squares", paper:"Equations: Stories, Formulas and Squares", code:() => "Stage 4 · MA4‑EQU‑C‑01",
    types:TYPES, levels:LV_(["bars to label, working with gaps, whole-number answers", "bars to cut up, and you write the moves", "draw the bar, blank lines under =, answers with √", "the same amount on both sides, a minus in front, and no frames"]), example,
    yourTurn:ytR([["A", `Write a story in which ${LX()} is a time. Write one in which ${LX()} is a price.`], ["BC", `Draw the bar for ${EQ("4x + 5 = 37")} and for ${EQ("4(x + 5) = 44")}. What is different?`], ["DE", "Write a story in which the answer to the equation isn’t the answer to the question."], ["F", "Write a formula that you know. Say what each letter stands for."], ["GH", `Use ${mF("P = 2l + 2w")} twice: once to work something out, and once with something to solve.`], ["I", "Write one story where 3.5 is a good answer, and one where it has to be 4."], ["J", "Draw a square with an area of 5 as well as you can. How long is its side?"], ["K", "Write an equation with two answers, one with one answer, and one with none."], ["L", `Find √7 to 1 decimal place without the √ key. Show how you closed in.`], ["M", "A friend says that 1.41 is √2. What would you say?"], ["N", `Write three equations with the same answers as ${sqIs(9)}.`], ["O", "Write a story whose equation has two answers, but only one of them fits. Then write one where both fit."], ["P", "Write a mistake that somebody could make here. What would you say to them?"]], ["Which one did you check by putting the number back in? Show it.", "Write a question like one of these for a friend, and its answer."]),
    api:{ barI, SQL, WFX } });
