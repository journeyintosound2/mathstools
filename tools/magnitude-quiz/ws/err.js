
  /* =====================================================================
     ABSOLUTE AND PERCENTAGE ERROR — the paper's makers and pictures (ws/err.js)
     ===================================================================== */
  const ER = ENG.err;
  const keyOf = q => JSON.stringify(q, (k, v) => v && v.d != null && v.e != null ? decStr(v, false) : v);
  const noun = I => I.short.replace(/^(a|an) /, "");
  const half = p => mulD(p, D("0.5"));
  const pctS = P => `${P.exact ? "=" : "≈"} ${NUMH(P.s)}%`;
  const UV = (x, u) => `${NUMH(x)}${u === "°C" ? "" : " "}${u}`;
  const theThing = t => /^(the|a|an|some) /.test(t) ? t : "the " + t;
  const pctAsk = P => P.exact ? "" : isZ(roundAt(P.x, -2)) ? " Give it to 2 significant figures." : " Give it to 2 decimal places.";

  /* ---------- the instrument, zoomed in between two numbered marks (mm) ---------- */
  function instSVG(q, R, o){
    o = o || {};
    const I = R.I;
    if(I.type === "digital"){
      const txt = fixStr(q.r, I.dp, false), W = 46, H = 18;
      return `<svg class="pic dg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="2.4" fill="#1e293b"/><rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="1.2" fill="#dcfce7"/>`
        + `<text x="${W - 8}" y="${H - 6.2}" text-anchor="end" font-size="7.4" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" fill="#14532d">${txt}</text><text class="svL" x="${W - 6.6}" y="${H - 6.2}" font-size="2.6" fill="#14532d">${I.u}</text></svg>`;
    }
    const lab = D(I.lab), A = R.labA, B = R.labB, p = R.p, n = I.div;
    const vert = I.type === "thermo" || I.type === "cyl";
    const len = vert ? (o.small ? 34 : 44) : 66, pad = 6;
    const pos = v => pad + (toF(subD(v, A)) / toF(lab)) * len;
    const uLab = x => fixStr(x, Math.max(0, -x.e) > 3 ? 0 : (x.e < 0 ? -x.e : 0));
    const P = pos(q.r);
    let s = "";
    if(!vert){
      const W = len + 2 * pad, H = o.key ? 31 : 27, y = 12;
      s = `<svg class="pic in" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
      if(I.type === "ruler") s += `<rect x="1" y="${y - 6}" width="${W - 2}" height="12" rx="1" fill="#fef3c7" stroke="#b45309" stroke-width=".3"/><rect x="1" y="${y + 7.4}" width="${Math.max(2, P - 1)}" height="3.6" rx=".8" fill="#fb923c" stroke="#c2410c" stroke-width=".3"/><line x1="${P}" y1="${y - 6}" x2="${P}" y2="${y + 11}" stroke="#c2410c" stroke-width=".3" stroke-dasharray=".8 .6"/>`;
      else s += `<rect x="1" y="${y - 6}" width="${W - 2}" height="12" rx="2" fill="#f8fafc" stroke="#334155" stroke-width=".3"/>`;
      for(let i = 0; i <= n; i++){ const x = pad + i * len / n, big = i === 0 || i === n, mid = n % 2 === 0 && i === n / 2;
        s += `<line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y - 6 + (big ? 5.2 : mid ? 3.8 : 2.6)}" stroke="#0f172a" stroke-width="${big ? .4 : .25}"/>`; }
      s += `<text class="svT" x="${pad}" y="${y + 3.2}" text-anchor="middle" font-size="3.4" fill="#0f172a">${uLab(A)}</text><text class="svT" x="${pad + len}" y="${y + 3.2}" text-anchor="middle" font-size="3.4" fill="#0f172a">${uLab(B)}</text>`;
      s += `<text class="svL" x="${W - 1}" y="${y - 7.2}" text-anchor="end" font-size="2.6" fill="#64748b">${I.u}</text>`;
      if(I.type === "scale") s += `<path d="M${P} ${y - 6.2} l-1.6 -2.6 h3.2 z" fill="#dc2626"/><line x1="${P}" y1="${y - 6}" x2="${P}" y2="${y + 1}" stroke="#dc2626" stroke-width=".45"/>`;
      if(o.key){ const a = half(p), x0 = pos(subD(q.r, a)), x1 = pos(addD(q.r, a)), yy = H - 4;
        s += `<rect x="${x0}" y="${y - 6}" width="${x1 - x0}" height="12" fill="#22c55e" fill-opacity=".22"/><path d="M${x0} ${yy} H${x1}" stroke="#15803d" stroke-width=".45"/><path d="M${x0} ${yy - 1} v2 M${x1} ${yy - 1} v2" stroke="#15803d" stroke-width=".45"/>`
          + `<text class="svL" x="${P}" y="${yy + 3.4}" text-anchor="middle" font-size="2.3" fill="#15803d">${dS(q.r)} ± ${dS(a)}</text>`; }
      return s + `</svg>`;
    }
    const W = o.key ? 40 : 30, H = len + 2 * pad, x = 12, w = 8;
    const Y = v => H - pos(v);
    s = `<svg class="pic in" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
    if(I.type === "thermo") s += `<rect x="${x}" y="1" width="${w}" height="${H - 2}" rx="${w / 2}" fill="#fff" stroke="#334155" stroke-width=".35"/><rect x="${x + w * .3}" y="${Y(q.r)}" width="${w * .4}" height="${H - 1 - Y(q.r)}" fill="#dc2626"/>`;
    else s += `<path d="M${x} 1 V${H - 1} H${x + w} V1" fill="#fff" stroke="#334155" stroke-width=".35"/><rect x="${x + .2}" y="${Y(q.r)}" width="${w - .4}" height="${H - 1.2 - Y(q.r)}" fill="#bfdbfe"/><path d="M${x + .2} ${Y(q.r) - .6} Q ${x + w / 2} ${Y(q.r) + .8} ${x + w - .2} ${Y(q.r) - .6}" fill="none" stroke="#1d4ed8" stroke-width=".35"/>`;
    for(let i = 0; i <= n; i++){ const yy = H - pad - i * len / n, big = i === 0 || i === n, mid = n % 2 === 0 && i === n / 2;
      s += `<line x1="${x}" y1="${yy}" x2="${x + (big ? 4.4 : mid ? 3.2 : 2.2)}" y2="${yy}" stroke="#0f172a" stroke-width="${big ? .4 : .25}"/>`; }
    s += `<text class="svT" x="${x - 1.4}" y="${H - pad + 1.2}" text-anchor="end" font-size="3.4" fill="#0f172a">${uLab(A)}</text><text class="svT" x="${x - 1.4}" y="${pad + 1.2}" text-anchor="end" font-size="3.4" fill="#0f172a">${uLab(B)}</text>`;
    s += `<text class="svL" x="${x + w + 1.2}" y="${pad - 2}" font-size="2.4" fill="#64748b">${I.u}</text>`;
    if(o.key){ const a = half(p), y0 = Y(addD(q.r, a)), y1 = Y(subD(q.r, a)), xx = x + w + 2.4;
      s += `<rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="#22c55e" fill-opacity=".25"/><path d="M${xx} ${y0} V${y1} M${xx - 1} ${y0} h2 M${xx - 1} ${y1} h2" stroke="#15803d" stroke-width=".45"/>`
        + `<text class="svL" x="${xx + 1.4}" y="${(y0 + y1) / 2 + 1}" font-size="2.3" fill="#15803d">± ${dS(a)}</text>`; }
    return s + `</svg>`;
  }
  /* ---------- percentage error as a double number line (mm) ---------- */
  function pctSVG(r, a, u, o){
    o = o || {};
    const W = 74, H = 22, x0 = 6, x1 = W - 8, y1 = 7, y2 = 16;
    const fr = Math.max(.07, Math.min(.3, toF(a) / toF(r) * 6)), xa = x0 + fr * (x1 - x0);
    let s = `<svg class="pic pc" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
    s += `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="#1d4ed8" stroke-width=".45"/><line x1="${x0}" y1="${y2}" x2="${x1}" y2="${y2}" stroke="#c2410c" stroke-width=".45"/>`;
    [[x0, "0", "0%"], [x1, `${dS(r)} ${u}`, "100%"]].forEach(([x, t, b]) => { s += `<line x1="${x}" y1="${y1 - 1.6}" x2="${x}" y2="${y2 + 1.6}" stroke="#94a3b8" stroke-width=".25" stroke-dasharray=".8 .6"/><text class="svT" x="${x}" y="${y1 - 2.2}" text-anchor="middle" font-size="2.9" fill="#1d4ed8">${t}</text><text class="svT" x="${x}" y="${y2 + 4}" text-anchor="middle" font-size="2.9" fill="#c2410c">${b}</text>`; });
    s += `<rect x="${x0}" y="${y1 - 1.1}" width="${xa - x0}" height="2.2" fill="#22c55e" fill-opacity=".45"/><line x1="${xa}" y1="${y1 - 1.6}" x2="${xa}" y2="${y2 + 1.6}" stroke="#15803d" stroke-width=".3"/>`;
    s += `<text class="svT" x="${xa + 1}" y="${y1 + 3.6}" font-size="2.7" fill="#15803d">${dS(a)} ${u}</text><text class="svT" x="${xa + 1}" y="${y2 - 1.4}" font-size="2.7" fill="#15803d">${o.key ? o.key : "?"}%</text>`;
    return s + `</svg>`;
  }

  /* ---------- A: read the scale ---------- */
  function wRead(level, i, o, used){
    const kind = level === "sweet" ? pick(["ruler", "cyl"]) : level === "mild" ? pick(["thermo", "scale", "cyl", "ruler"]) : pick(["thermo", "scale", "cyl", "ruler", "digital"]);
    const q = fresh(used, keyOf, () => gen(ER, 1, kind, (q, R) => R.dig || (!sameD(q.r, R.labA) && !sameD(q.r, R.labB))));
    const R = ER.derive(q), I = R.I, dig = I.type === "digital";
    if(dig) return { q, side:true, cc:"rd", ask:`${cap(I.name)} shows this. What is its precision?`, fig:instSVG(q, R),
      ans:() => NUMB("Precision:", I.u), key:`Precision ${UV(R.p, I.u)}`, why:`The last digit is in the ${R.p.e < 0 ? ER.PLACES[R.p.e] : "ones"} place, so the display goes up in steps of ${NUMH(R.p)} ${I.u}.` };
    const spaces = I.div, nDiv = Math.round(toF(subD(q.r, R.labA)) / toF(R.p));
    return { q, side:true, cc:"rd", ask:`${cap(I.short)}, zoomed in between two numbered marks. Count the spaces: what is its precision (one small division), and what does it read?`, fig:instSVG(q, R), figKey:instSVG(q, R),
      ans:Lv => (Lv === 0 ? LINE("Spaces:") : "") + NUMB("Precision:", I.u) + NUMB("Reading:", I.u),
      key:`Precision ${UV(R.p, I.u)}; reading ${UV(q.r, I.u)}`, why:`${dS(D(I.lab))} ÷ ${spaces} spaces = ${UV(R.p, I.u)}; ${nDiv} division${nDiv === 1 ? "" : "s"} past ${dS(R.labA)}.` };
  }
  /* ---------- B: absolute error and the limits ---------- */
  function wAbs(level, i, o, used){
    const pic = level === "sweet" || level === "mild";
    const kind = level === "sweet" ? pick(["ruler", "cyl", "scale"]) : level === "mild" ? pick(["thermo", "digital", "cyl", "ruler"]) : pick(["thermo", "scale", "cyl", "ruler", "digital"]);
    const q = fresh(used, keyOf, () => gen(ER, 2, kind));
    const R = ER.derive(q), I = R.I, dig = I.type === "digital";
    const say = dig ? `${cap(I.name)} shows ${CALCH(fixStr(q.r, I.dp, false))} ${I.u}.` : pic ? `${cap(I.short)} reads ${NUMH(q.r)}${UN(I.u)}.` : `${cap(I.name)} reads ${NUMH(q.r)}${UN(I.u)}.`;
    return { q, side:pic && !dig, cc:"ab", ask:`${say} What is the absolute error? Between which two values is the true ${dig || !pic ? "value" : "value"}?`,
      fig:pic && !dig ? instSVG(q, R) : null, figKey:pic && !dig ? instSVG(q, R, { key:true }) : null,
      ans:Lv => (Lv === 0 ? NUMB("Precision:", I.u) + `<div class="ptAns ind"><span class="wd">Absolute error:</span><span class="mpre">½ ×</span>${BX("")}<span class="mpre">=</span>${BX("")}</div>` : NUMB("Absolute error:", I.u))
        + `<div class="ptAns ind"><span class="wd">Between</span>${BX("w")}<span class="wd">and</span>${BX("w")}<span class="un">${I.u}</span></div>`,
      key:`± ${UV(R.a, I.u)}: between ${NUMH(R.lo)} and ${UV(R.hi, I.u)}`, why:`Precision ${UV(R.p, I.u)}; the true value is within half a division: ½ × ${NUMH(R.p)} = ${NUMH(R.a)}.` };
  }
  /* ---------- C: percentage error ---------- */
  function wPct(level, i, o, used){
    const kind = level === "sweet" ? "one" : level === "mild" ? pick(["one", "given"]) : "given";
    const q = fresh(used, keyOf, () => gen(ER, 3, kind, (q, R) => (level === "sweet" || level === "mild" ? R.pct.exact : true) && !isZ(R.pct.v) && (level === "sweet" ? R.I && R.I.type !== "digital" : true)));
    const R = ER.derive(q), P = R.pct;
    let ask, u;
    if(kind === "given"){ const g = R.g; u = g.u; ask = `${g.what} is ${NUMH(q.r)}${UN(u)}, measured to the nearest ${NUMH(q.p)}${UN(u)}. What is the percentage error?`; }
    else { const I = R.I; u = I.u; ask = `${cap(I.name)} measures ${theThing(q.thing)} as ${NUMH(q.r)}${UN(u)}. What is the percentage error?`; }
    const pic = level === "sweet";
    return { q, side:pic, cc:"pc", ask:ask + pctAsk(P), fig:pic ? pctSVG(q.r, R.a, u) : null, figKey:pic ? pctSVG(q.r, R.a, u, { key:P.s }) : null,
      ans:Lv => (Lv <= 1 ? NUMB("Absolute error:", u) + `<div class="ptAns ind">${BX("")}<span class="tx">÷</span>${BX("")}<span class="tx">× 100% =</span>${BX("w")}<span class="un">%</span></div>` : wls(1) + LINE("Percentage error:", `<span class="un">%</span>`)),
      key:`${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${pctS(P)}`, why:`Absolute error = ½ × ${NUMH(R.p)} = ${UV(R.a, u)}: the error as a part of the measurement.` };
  }
  /* ---------- D: which is more accurate? ---------- */
  function wCmp(level, i, o, used){
    const q = fresh(used, keyOf, () => gen(ER, 3, "compare", (q, R) => R.A.pct.s !== R.B.pct.s));
    const R = ER.derive(q), c = R.c;
    const A = c.a.name.replace(/^the /, ""), B = c.b.name.replace(/^the /, "");
    const tb = key => `<table class="nmT"><tr><th></th><th>Measurement</th><th>Absolute error</th><th>Percentage error</th></tr>`
      + [[A, R.A], [B, R.B]].map(([nm, X]) => `<tr><td style="font-family:var(--uiFont);font-size:.74em;font-weight:850">${cap(nm)}</td><td>${NUMH(X.r)}${UN(c.u)}</td><td${key ? ' class="k"' : ""}>${key ? NUMH(X.a) : ""}</td><td${key ? ' class="k"' : ""}>${key ? `${X.pct.exact ? "" : "≈ "}${X.pct.s}%` : ""}</td></tr>`).join("") + `</table>`;
    const good = R.better === "A" ? A : B;
    return { q, cc:"cm", ask:`${c.t} Which measurement is more accurate? Fill in the table${R.A.pct.exact && R.B.pct.exact ? "" : " (percentages to 2 decimal places)"}.`,
      body:tb(false), bodyKey:tb(true), ans:() => LINE("More accurate:"),
      key:`The ${good}`, why:`The smaller percentage error is more accurate.${!c.a.p && !c.b.p ? " The same absolute error is a smaller part of a bigger measurement." : ""}` };
  }
  /* ---------- E: which is more precise? ---------- */
  function wPrec(level, i, o, used){
    const [a, b] = fresh(used, x => x.join(), () => pick([["k5", "k20"], ["mm", "half"], ["c2", "c10"], ["t1", "t2"], ["c10", "jug"], ["half", "metre"]]));
    const IA = ER.INST[a], IB = ER.INST[b], pa = ER.precOf(IA), pb = ER.precOf(IB);
    const first = Math.random() < .5;
    const X = first ? IA : IB, Y = first ? IB : IA;
    return { cc:"pr", ask:`Which is more precise: ${X.name}, or ${Y.name}? Give the precision of each.`,
      ans:() => `<div class="ptAns ind"><span class="wd">Precisions:</span>${BX("w")}<span class="un">${X.u}</span><span class="wd">and</span>${BX("w")}<span class="un">${Y.u}</span></div>` + LINE("More precise:"),
      key:`${NUMH(ER.precOf(X))} ${X.u} and ${NUMH(ER.precOf(Y))} ${Y.u}: ${(cmpD(pa, pb) <= 0 ? IA : IB).name} is more precise`, why:`The smaller the smallest division, the more precise.` };
  }
  /* ---------- F: work backwards ---------- */
  function wBackE(level, i, o, used){
    const v = level === "sweet" || level === "mild" ? "prec" : level === "medium" ? pick(["prec", "meas"]) : pick(["meas", "short"]);
    if(v === "prec"){
      const [u, ps] = pick([["m", ["0.1", "0.01"]], ["kg", ["0.1", "0.5"]], ["L", ["0.05", "0.1"]], ["s", ["0.01", "0.1"]]]), p = D(pick(ps)), a = half(p), r = mulD(p, D(String(rnd(25, 180))));
      return { cc:"bk", ask:`A measurement is written as ${NUMH(r)}${UN(u)} ± ${NUMH(a)}${UN(u)}. What is the precision of the instrument? Between which two values is the true value?`,
        ans:() => NUMB("Precision:", u) + `<div class="ptAns ind"><span class="wd">Between</span>${BX("w")}<span class="wd">and</span>${BX("w")}<span class="un">${u}</span></div>`,
        key:`Precision ${NUMH(p)} ${u}; between ${NUMH(subD(r, a))} and ${NUMH(addD(r, a))} ${u}`, why:`± ${NUMH(a)} is half the precision: 2 × ${NUMH(a)} = ${NUMH(p)}.` };
    }
    if(v === "meas"){
      for(let t = 0; t < 60; t++){
        const a = D(pick(["0.5", "0.05", "5", "0.25", "0.1", "2.5"])), pc = D(pick(["1", "2", "4", "5", "10", "0.5", "2.5", "0.2"]));
        const r = divD(mulD(a, D("100")), pc, 10);
        if(!r.exact || sigs(r.x) > 3 || toF(r.x) > 5000) continue;
        const u = pick(["kg", "m", "L"]);
        return { cc:"bk", ask:`A measurement has an absolute error of ${NUMH(a)}${UN(u)} and a percentage error of ${NUMH(pc)}%. What was the measurement?`,
          ans:Lv => wls(Lv <= 1 ? 1 : 2) + NUMB("Measurement:", u), key:`${NUMH(r.x)} ${u}`, why:`${NUMH(a)} is ${NUMH(pc)}% of it: 1% is ${NUMH(divD(a, pc, 10).x)}, so 100% is ${NUMH(r.x)}.` };
      }
    }
    const [lbl, p, u] = pick([["a ruler marked in millimetres", "1", "mm"], ["a kitchen scale marked every 5 g", "5", "g"], ["a measuring cylinder marked every 2 mL", "2", "mL"], ["a stopwatch that shows hundredths of a second", "0.01", "s"]]);
    const pc = D(pick(["1", "2", "0.5"])), a = half(D(p)), r = divD(mulD(a, D("100")), pc, 10).x;
    return { cc:"bk", ask:`You measure with ${lbl}. What is the smallest measurement that has a percentage error of ${NUMH(pc)}% or less?`,
      ans:Lv => wls(Lv <= 1 ? 1 : 2) + NUMB("Smallest measurement:", u), key:`${NUMH(r)} ${u}`, why:`Absolute error ${NUMH(a)} ${u}; ${NUMH(a)} ÷ ${NUMH(pc)} × 100 = ${NUMH(r)}. Anything longer has a smaller percentage error.` };
  }
  /* ---------- G: spot the mistake ---------- */
  function wMisE(level, i, o, used){
    const kinds = level === "sweet" || level === "mild" ? ["half", "gap"] : ["half", "gap", "div", "pct"];
    const kind = kinds[(i + MSEED) % kinds.length], nm = pick(["Ella", "Noah", "Kai", "Zoe", "Jack", "Ruby"]);
    const A = "Spot the mistake: what went wrong? Then give the right answer.";
    if(kind === "half"){ const I = ER.INST[pick(["jug", "c2", "k20", "bath", "t2"])], p = ER.precOf(I);
      return { ask:A, body:WORKW(nm, [{ h:`${cap(I.name)}: precision ${NUMH(p)} ${I.u},` }, { h:`so the absolute error is ${NUMH(p)} ${I.u}.`, bad:true }]), ans:MIS_ANS,
        key:`± ${NUMH(half(p))} ${I.u}`, why:`The absolute error is half the precision: the true value is within half a division.` }; }
    if(kind === "gap"){ const I = ER.INST[pick(["mm", "k5", "c10", "t1", "metre"])], p = ER.precOf(I);
      return { ask:A, body:WORKW(nm, [{ h:`${cap(I.short)} is numbered every ${I.lab} ${I.u}, with ${wordN(I.div)} spaces between the numbers.` }, { h:`Its precision is ${I.lab} ${I.u}.`, bad:true }]), ans:MIS_ANS,
        key:`${NUMH(p)} ${I.u}`, why:`The precision is the smallest division: ${I.lab} ÷ ${I.div} = ${NUMH(p)}.` }; }
    const q = gen(ER, 3, "given", (q, R) => !isZ(R.pct.v)), R = ER.derive(q), u = R.g.u;
    if(kind === "div"){ const w = divD(mulD(q.r, D("100")), R.a, 6).x;
      return { ask:A, body:WORKW(nm, [{ h:`${NUMH(q.r)} ${u}, to the nearest ${NUMH(q.p)} ${u}:` }, { h:`${NUMH(q.r)} ÷ ${NUMH(R.a)} × 100% = ${NUMH(roundSig(w, 4))}%`, bad:true }]), ans:MIS_ANS,
        key:`${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${pctS(R.pct)}`, why:`Divided the wrong way: the error is a small part of the measurement.` }; }
    const w = ER.pctOf(q.p, q.r);
    return { ask:A, body:WORKW(nm, [{ h:`${NUMH(q.r)} ${u}, to the nearest ${NUMH(q.p)} ${u}:` }, { h:`${NUMH(q.p)} ÷ ${NUMH(q.r)} × 100% ${w.exact ? "=" : "≈"} ${NUMH(w.s)}%`, bad:true }]), ans:MIS_ANS,
      key:`${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${pctS(R.pct)}`, why:`Used the precision; the absolute error is half of it, ${NUMH(R.a)} ${u}.` };
  }
  /* ---------- H: fluency ---------- */
  function wFluE(level, i, o, used){
    const q = fresh(used, keyOf, () => gen(ER, 3, "given", (q, R) => level === "sweet" || level === "mild" ? R.pct.exact : true)), R = ER.derive(q), u = R.g.u;
    return { q, cc:"flu", ask:"", body:`<span class="fluE">${NUMH(q.r)}${UN(u)} <span class="un">(nearest ${dS(q.p)})</span>: between</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:`${NUMH(R.lo)} and ${NUMH(R.hi)} ${u}` };
  }

  /* =====================================================================
     THE PAGE
     ===================================================================== */
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const two = o => o.density === "roomy" ? 1 : 2;
  const full = () => 1;
  const withBody = (q0, n, o, key) => card(key && q0.bodyKey ? Object.assign({}, q0, { body:q0.bodyKey }) : q0, n, o, key);
  const TYPES = [
    { k:"A", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Read the scale",
      desc:"A ruler, measuring cylinder, thermometer or scale zoomed in between two numbered marks: count the spaces for the precision, then read it. Digital displays from Medium.",
      ex:() => `10 mL ÷ 5 spaces = 2 mL`, head:() => "Read the scale: the precision is one small division.", cols:two, make:mk(wRead), card },
    { k:"B", col:"#1d4ed8", bg:"#eff6ff", n:3, title:"Absolute error and the limits",
      desc:"The true value is within half a division: the absolute error, then the two limits. The scale is printed at Sweet and Mild; instruments in words and digital displays after that.",
      ex:() => `${NUMH("22")} mL ± ${NUMH("1")} mL`, head:() => "Absolute error: half the precision, either side of the reading.", cols:two, make:mk(wAbs), card },
    { k:"C", col:"#c2410c", bg:"#fff7ed", n:3, title:"Percentage error",
      desc:"The absolute error as a percentage of the measurement. A double number line at Sweet; answers that come out exactly at Sweet and Mild, to 2 decimal places after that.",
      ex:() => `${NUMH("0.5")} ÷ ${NUMH("25")} × 100% = 2%`, head:() => "Percentage error: absolute error ÷ measurement × 100%.", cols:two, make:mk(wPct), card },
    { k:"D", col:"#7c3aed", bg:"#faf5ff", n:1, title:"Which is more accurate?",
      desc:"Two measurements in a table: the absolute and percentage errors, then the more accurate one (the smaller percentage error).",
      ex:() => `a paperclip or a desk`, head:() => "Which is more accurate? The smaller percentage error.", cols:full, make:mk(wCmp), card:withBody },
    { k:"E", col:"#334155", bg:"#f8fafc", n:1, title:"Which is more precise?",
      desc:"Two instruments: the precision of each, and which is more precise (the smaller division).",
      ex:() => `1 mm or 5 mm`, head:() => "Which is more precise? The smaller division.", cols:two, make:mk(wPrec), card },
    { k:"F", col:"#0e7490", bg:"#ecfeff", n:2, title:"Work backwards",
      desc:"The precision from ± (Sweet, Mild), the measurement from its percentage error (Medium), the shortest length for 1% or less (Spicy).",
      ex:() => `± ${NUMH("0.05")} → precision ${NUMH("0.1")}`, head:() => "Work backwards.", cols:two, make:mk(wBackE), card },
    { k:"G", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"A whole division as the error, the gap between the numbers as the precision (Sweet, Mild); dividing the wrong way, using the precision in the percentage (Medium, Spicy).",
      ex:() => `precision 2 mL, so ± 2 mL?`, head:() => "Spot the mistake: what went wrong? Then give the right answer.", cols:two, make:mk(wMisE), card },
    { k:"H", col:"#334155", bg:"#f8fafc", n:10, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"A measurement to the nearest something: write the two limits. Good as a warm-up page on its own.",
      ex:() => `${NUMH("4.6")} m (nearest 0.1): between ____`, head:() => "Fluency: the limits.", cols:o => o.density === "tight" ? 2 : 1, make:mk(wFluE), card }
  ];
  function example(){
    const q = { tab:2, kind:"cyl", inst:"c2", r:D("46"), t:46.3 }, R = ER.derive(q);
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exFig">${instSVG(q, R, { key:true, small:true })}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a measuring cylinder reads 46 mL</span></div>`
      + `<div class="exLine"><span class="k">PRECISION</span>${W("numbered every 10 mL, 5 spaces between:")} 10 ÷ 5 = ${NUMH("2")} mL</div>`
      + `<div class="exLine"><span class="k">ABSOLUTE ERROR</span>${W("half a division:")} ½ × 2 = ${NUMH("1")} mL,&ensp;${W("so")} ${NUMH("46")} ± ${NUMH("1")} mL: ${W("between")} ${NUMH("45")} ${W("and")} ${NUMH("47")} mL</div>`
      + `<div class="exLine"><span class="k">PERCENTAGE ERROR</span>${NUMH("1")} ÷ ${NUMH("46")} × 100% ≈ ${NUMH("2.17")}%</div></div></div>`;
  }
  const LV_ = [
    { k:"sweet",  name:"Sweet",  ex:"rulers and cylinders", cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:"thermometers, exact %", cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:"in words, 2 d.p.", cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:"backwards, compare", cls:"spicy",  col:"#dc2626" }
  ];
  startPage({ title:"Absolute and Percentage Error", paper:"Numbers of Any Magnitude: Absolute and Percentage Error", code:"Stage 5 · MA5-MAG-C-01",
    types:TYPES, levels:LV_, example,
    yourTurn:n => [
      `Measure something with a ruler. Write the measurement with its absolute error, and work out the percentage error.`,
      `Why does the same ruler give a smaller percentage error for a longer object? Give an example.`,
      `Make up a "spot the mistake" question about measurement error for a partner, with the answer.`,
      `A length is 50 cm ± 0.5 cm. Write two more measurements with the same percentage error.`,
      `Which would you rather use to weigh a letter: a kitchen scale marked every 5 g or bathroom scales? Explain with percentage error.`
    ][n % 5],
    api:{ wRead, wAbs, wPct, wCmp, wPrec, wBackE, wMisE, wFluE, instSVG, pctSVG } });
