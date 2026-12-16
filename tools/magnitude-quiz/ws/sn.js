
  /* =====================================================================
     SCIENTIFIC NOTATION — the paper's makers and pictures (ws/sn.js)
     ===================================================================== */
  const SN = ENG.sn;
  const snU = q => SN.MEAS[q.m || "len"].u;
  const zerosOf = x => x.e > 0 ? x.e : lead(x) < 0 ? -lead(x) - 1 : 0;
  const frontOf = x => pow10(x, -lead(x));
  const setMeas = m => () => { SN.S.set.meas = m; };
  const keyOf = q => JSON.stringify(q, (k, v) => v && v.d != null && v.e != null ? decStr(v, false) : v);

  /* ---------- the digits travel: a place value strip with the number in it (mm) ---------- */
  function pvSVG(x, o){
    o = o || {};
    const L = lead(x), last = Math.min(x.e, 0);
    const hi = Math.max(L, 0), lo = Math.min(last, L < 0 ? L : 0, -1);
    const cols = [];
    for(let k = hi; k >= lo; k--) cols.push(k);
    const cw = cols.length > 11 ? 6.4 : 7.4, W = cols.length * cw + 4, H = o.key ? 27 : 19, y0 = 6;
    /* the digit in the 10^k place: the number's own digits, zeros holding places up to the ones, grey zeros in front of a small number */
    const dig = k => k >= x.e && k <= L ? x.d[L - k] : k < x.e && k >= 0 ? "0" : k > L && k <= 0 ? "0" : "";
    let s = `<svg class="pic pv" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
    cols.forEach((k, i) => {
      const X0 = 2 + i * cw, on = k === 0;
      s += `<rect x="${X0}" y="${y0}" width="${cw}" height="8" fill="${on ? "#fff7ed" : "#fff"}" stroke="${on ? "#fb923c" : "#334155"}" stroke-width="${on ? .45 : .25}"/>`;
      s += `<text class="svL" x="${X0 + cw / 2}" y="${y0 - 1.4}" text-anchor="middle" font-size="2.5" fill="#1d4ed8">10<tspan dy="-1" font-size="1.8">${String(k).replace("-", "−")}</tspan></text>`;
      const d = dig(k), grey = k > L;
      if(d) s += `<text class="svT" x="${X0 + cw / 2}" y="${y0 + 6}" text-anchor="middle" font-size="5" fill="${grey ? "#94a3b8" : k === L ? "#c2410c" : "#0f172a"}">${d}</text>`;
      if(k === 0) s += `<circle cx="${X0 + cw}" cy="${y0 + 7.2}" r=".55" fill="#0f172a"/>`;
    });
    if(o.key && L !== 0){ const mid = "ah" + (++SVGN);
      const iL = cols.indexOf(L), i0 = cols.indexOf(0), xa = 2 + iL * cw + cw / 2, xb = 2 + i0 * cw + cw / 2, yy = y0 + 11;
      s += `<path d="M${xa} ${yy} Q ${(xa + xb) / 2} ${yy + 5} ${xb} ${yy}" fill="none" stroke="#7c3aed" stroke-width=".4" marker-end="url(#${mid})"/>`;
      s += `<defs><marker id="${mid}" markerWidth="3" markerHeight="3" refX="2.4" refY="1.5" orient="auto"><path d="M0 0 L3 1.5 L0 3 z" fill="#7c3aed"/></marker></defs>`;
      s += `<text class="svL" x="${(xa + xb) / 2}" y="${yy + 7.4}" text-anchor="middle" font-size="2.4" fill="#6d28d9">${Math.abs(L)} place${Math.abs(L) === 1 ? "" : "s"}</text>`;
    }
    return s + `</svg>`;
  }
  /* ---------- the prefixes as steps of × 10 (mm) ---------- */
  function preSVG(m, from, to, key){
    const ps = (m === "time" ? ["", "m", "µ", "n"] : m === "mass" ? ["M", "k", "", "m", "µ"] : ["k", "", "c", "m", "µ", "n"]).filter(p => p !== "c" || from === "c" || to === "c").filter(p => p !== "m" || !(from === "c" || to === "c") || from === "m" || to === "m");
    const e = p => SN.PRE[p].e, hi = Math.max(...ps.map(e)), lo = Math.min(...ps.map(e));
    const n = hi - lo, sw = Math.min(5.2, 86 / n), W = n * sw + 12, H = key ? 22 : 17, y = 8, u = SN.MEAS[m].u;
    const X = ex => 6 + (hi - ex) * sw;
    let s = `<svg class="pic pre" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><line x1="${X(hi)}" y1="${y}" x2="${X(lo)}" y2="${y}" stroke="#334155" stroke-width=".35"/>`;
    for(let k = hi; k >= lo; k--) s += `<line x1="${X(k)}" y1="${y - 1}" x2="${X(k)}" y2="${y + 1}" stroke="#334155" stroke-width=".25"/>`;
    ps.forEach(p => { const on = p === from || p === to;
      s += `<line x1="${X(e(p))}" y1="${y - 2.4}" x2="${X(e(p))}" y2="${y + 2.4}" stroke="${on ? "#1d4ed8" : "#334155"}" stroke-width="${on ? .6 : .4}"/>`;
      s += `<text class="svT" x="${X(e(p))}" y="${y - 3.4}" text-anchor="middle" font-size="3" fill="${on ? "#1d4ed8" : "#0f172a"}" font-weight="${on ? 800 : 600}">${p}${u}</text>`; });
    s += `<text class="svL" x="${W / 2}" y="${y + 5.6}" text-anchor="middle" font-size="2.3" fill="#64748b">each small step: × 10 or ÷ 10</text>`;
    if(key){
      const a = X(e(from)), b = X(e(to)), k = Math.abs(e(from) - e(to));
      s += `<path d="M${a} ${y + 8} L${b} ${y + 8}" stroke="#7c3aed" stroke-width=".45"/><path d="M${b} ${y + 8} l${a < b ? -1.4 : 1.4} -.9 v1.8 z" fill="#7c3aed"/>`;
      s += `<text class="svL" x="${(a + b) / 2}" y="${y + 11.6}" text-anchor="middle" font-size="2.4" fill="#6d28d9">${k} step${k === 1 ? "" : "s"}</text>`;
    }
    return s + `</svg>`;
  }

  /* ---------- A: the digits travel (the place value strip) ---------- */
  function wTravel(level, i, o, used){
    const kind = level === "sweet" ? "big" : level === "mild" ? (i % 2 ? "small" : "big") : pick(["big", "small"]);
    const q = fresh(used, keyOf, () => gen(SN, 2, kind, (q, R) => { const n = Math.abs(lead(R.x)), s = sigs(R.x);
      return level === "sweet" ? n >= 2 && n <= 6 && s <= 2 : level === "mild" ? n <= 7 && s <= 3 : level === "medium" ? n >= 2 && n <= 9 : n >= 4 && n <= 10 && s >= 2; }));
    const R = SN.derive(q), x = R.x, L = lead(x), dir = L > 0 ? "right" : "left";
    return { q, cc:"tv", side:true, ask:`Write ${NUMH(x)} in scientific notation.`,
      fig:pvSVG(x), figKey:pvSVG(x, { key:true }),
      ans:Lv => Lv === 0 ? `<div class="lineQ">The ${x.d[0]} moves to the ones place: how many places, and which way?</div>` + LINE("Places:") + SCIB(`${NUMH(x)} = `)
        : Lv === 1 ? SCIB(`${NUMH(x)} = `) : LINE("") ,
      key:`${NUMH(x)} = ${SCIX(x)}`,
      why:`The ${x.d[0]} travels ${wordN(Math.abs(L))} place${Math.abs(L) === 1 ? "" : "s"} to the ${dir}${L > 0 ? "" : ""} to make ${NUMH(frontOf(x))}, a number from 1 up to 10, so the power is ${String(L).replace("-", "−")}.` };
  }
  /* ---------- B: write in scientific notation ---------- */
  function wWrite(level, i, o, used){
    if(level === "medium" && i % 2 === 1 || level === "spicy" && i % 3 === 1){
      const meas = pick(["len", "mass"]);
      const q = fresh(used, keyOf, () => gen(SN, 2, "prefix", q => ["k", "m", "µ", "n"].includes(q.p) && !(q.m === "mass" && q.p === "n"), setMeas(meas)));
      const R = SN.derive(q), u = snU(q), P = SN.PRE[q.p];
      return { q, ask:`Write ${NUMH(q.v)}${UN(q.p + u)} in ${SN.MEAS[q.m].unit}s, in scientific notation.`,
        ans:Lv => Lv <= 1 ? SCIB(`${NUMH(q.v)} ${q.p}${u} = `, u) : LINE("", `<span class="un">${u}</span>`),
        key:`${NUMH(q.v)} ${q.p}${u} = ${SCIX(R.x)} ${u}`, why:`${cap(P.name)} means × ${P10H(P.e)}: ${NUMH(q.v)} × ${P10H(P.e)} = ${SCIX(R.x)}.` };
    }
    if(level === "spicy" && i % 3 === 2){
      /* not yet in scientific notation: tidy it up */
      const f = rnd(11, 95), p = rnd(-6, 8), wr = mkD(1, String(f), 0), x = pow10(wr, p);
      return { ask:`${SCIH(String(f), p)} is not in scientific notation. Write it correctly.`,
        ans:() => LINE(""), key:SCIX(x), why:`${f} = ${SCIX(D(String(f)))}, so ${SCIH(String(f), p)} = ${SCIH(dS(frontOf(D(String(f)))), 1)} × ${P10H(p)} = ${SCIX(x)}: the front number must be from 1 up to 10.` };
    }
    const kind = level === "sweet" ? "big" : i % 2 ? "small" : "big";
    const q = fresh(used, keyOf, () => gen(SN, 2, kind, (q, R) => { const n = Math.abs(lead(R.x)); return level === "sweet" ? n >= 3 && n <= 7 : level === "mild" ? n <= 8 : true; }));
    const R = SN.derive(q), x = R.x;
    return { q, ask:`Write ${NUMH(x)} in scientific notation.`,
      ans:Lv => Lv <= 1 ? SCIB(`${NUMH(x)} = `) : LINE(""),
      key:SCIX(x), why:`The first digit travels ${wordN(Math.abs(lead(x)))} place${Math.abs(lead(x)) === 1 ? "" : "s"}${lead(x) < 0 ? " (a number less than 1: a negative power)" : ""}.${zerosOf(x) !== Math.abs(lead(x)) ? ` (Not the ${wordN(zerosOf(x))} zeros.)` : ""}` };
  }
  /* ---------- C: back to a decimal (and calculator displays) ---------- */
  function wBack(level, i, o, used){
    const calc = level === "spicy" ? i % 2 === 0 : level === "medium" ? i % 2 === 1 : false;
    if(calc){
      const q = fresh(used, keyOf, () => gen(SN, 2, "calc", (q, R) => Math.abs(lead(R.x)) <= 9));
      const R = SN.derive(q);
      return { q, ask:`A calculator shows ${CALCH(calcOf(R.x))}. Write the number in scientific notation and as a decimal.`,
        ans:Lv => Lv <= 1 ? SCIB("") + NUMB("As a decimal:") : LINE("Scientific notation:") + LINE("As a decimal:"),
        key:`${SCIX(R.x)} = ${NUMH(R.x)}`, why:`E means "× 10 to the power".` };
    }
    const neg = level === "sweet" ? false : level === "mild" ? i % 2 === 1 : null;
    const q = fresh(used, keyOf, () => gen(SN, 2, "back", q => neg == null || (lead(q.x) < 0) === neg));
    const R = SN.derive(q), L = lead(R.x);
    return { q, ask:`Write ${SCIX(q.x)} as a decimal.`,
      ans:Lv => Lv === 0 ? LINE(`The digits move ${wordN(Math.abs(L))} places to the`) + LINE("=") : LINE("="),
      key:NUMH(R.x), why:`× ${P10H(L)} moves the digits ${wordN(Math.abs(L))} place${Math.abs(L) === 1 ? "" : "s"} to the ${L > 0 ? "left (bigger)" : "right (smaller)"}; zeros hold the empty places.` };
  }
  /* ---------- D: prefixes ---------- */
  function wPrefix(level, i, o, used){
    const meas = pick(level === "sweet" ? ["len", "mass"] : ["len", "mass", "time"]);
    const q = fresh(used, keyOf, () => gen(SN, 1, "prefix", (q, R) => { const k = Math.abs(R.k); return level === "sweet" ? k === 3 : level === "mild" ? k >= 2 && k <= 6 : k >= 3; }, setMeas(meas)));
    const R = SN.derive(q), u = snU(q), fu = q.from + u, tu = q.to + u, k = R.k, pic = level === "sweet" || level === "mild";
    const sci = level === "spicy";
    return { q, side:pic, ask:`Change the unit: ${NUMH(q.v)}${UN(fu)} = ? ${tu}${sci ? ". Give the answer in scientific notation." : ""}`,
      fig:pic ? preSVG(q.m, q.from, q.to, false) : null, figKey:pic ? preSVG(q.m, q.from, q.to, true) : null,
      ans:Lv => (Lv === 0 ? LINE(`Steps of × 10 from ${fu} to ${tu}:`) : "") + (sci ? SCIB(`${NUMH(q.v)} ${fu} = `, tu) : NUMB(`${NUMH(q.v)} ${fu} =`, tu)),
      key:`${NUMH(q.v)} ${fu} = ${sci ? SCIX(R.res) : NUMH(R.res)} ${tu}`,
      why:`${wordN(Math.abs(k))} step${Math.abs(k) === 1 ? "" : "s"} ${k > 0 ? "down to a smaller unit: × " : "up to a bigger unit: ÷ "}${P10H(Math.abs(k))}. A smaller unit fits in more times.` };
  }
  /* ---------- E: put them in order ---------- */
  function wOrder(level, i, o, used){
    const kind = level === "sweet" ? "big" : level === "mild" ? "small" : level === "medium" ? "mixed" : "ctx";
    const meas = pick(["len", "mass", "time"]);
    const q = fresh(used, keyOf, () => gen(SN, 3, kind, null, setMeas(meas)));
    const R = SN.derive(q), u = kind === "ctx" ? snU(q) : "", LT = "PQRS";
    const show = j => (q.show[j] === "dec" ? NUMH(q.xs[j]) : SCIX(q.xs[j])) + (u ? UN(u) : "");
    const lab = j => kind === "ctx" ? `<span class="olab">${SN.objOf(q.m, q.ids[j]).lab}</span> ` : "";
    const list = `<div class="chips4">${q.xs.map((x, j) => `<span class="chip"><b class="ltr">${LT[j]}</b> ${lab(j)}${show(j)}</span>`).join("")}</div>`;
    return { q, cc:"od", ask:`Write the letters in order, smallest first.`, body:list,
      ans:Lv => `<div class="ptAns ind">${BX("s")}<span class="lt">&lt;</span>${BX("s")}<span class="lt">&lt;</span>${BX("s")}<span class="lt">&lt;</span>${BX("s")}</div>`,
      key:R.ord.map(j => LT[j]).join(" &lt; "),
      why:`The power decides first${level !== "sweet" ? " (10⁻² is bigger than 10⁻⁵)" : ""}; where two share a power, the front number decides: ${R.ord.map(j => show(j)).join(" &lt; ")}.` };
  }
  /* ---------- F: multiply and divide ---------- */
  function wMul(level, i, o, used){
    const kind = level === "sweet" ? "mul" : level === "mild" ? pick(["div", "neg"]) : level === "medium" ? pick(["tidy", "neg", "div"]) : pick(["tidy", "est"]);
    const q = fresh(used, keyOf, () => gen(SN, 4, kind));
    const R = SN.derive(q), expr = M_(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`);
    if(q.est) return { q, ask:`Estimate ${expr} by rounding each front number to 1 significant figure. Then use a calculator, and give the answer to 3 significant figures.`,
      ans:Lv => LINE("Estimate:") + LINE("Calculator:"),
      key:`Estimate ${SCIX(R.est)}; calculator ${SCIX(R.ans)}`, why:`${NUMH(R.fa)} ≈ ${NUMH(R.ea)} and ${NUMH(R.fb)} ≈ ${NUMH(R.eb)}: ${NUMH(R.ea)} ${q.op} ${NUMH(R.eb)} = ${NUMH(R.efr)}, and the powers give ${P10H(R.pr)}.` };
    return { q, ask:`Work it out. Give the answer in scientific notation: ${expr}`,
      ans:Lv => Lv === 0 ? `<div class="ptAns ind"><span class="wd">Front numbers:</span>${BX("")}<span class="wd">Powers:</span>${BX("s")}</div>` + SCIB("= ")
        : Lv === 1 ? SCIB("= ") : wls(1) + LINE("="),
      key:SCIX(R.ans), why:`Front numbers ${NUMH(R.fa)} ${q.op} ${NUMH(R.fb)} = ${NUMH(R.fr)}; powers ${P10H(R.pa)} ${q.op} ${P10H(R.pb)} = ${P10H(R.pr)} (they ${q.op === "×" ? "add" : "subtract"}).${R.tidy ? ` Tidy up so the front number is from 1 up to 10.` : ""}` };
  }
  /* ---------- G: in context ---------- */
  function wCtx(level, i, o, used){
    const q = fresh(used, q => String(q.ctx), () => gen(SN, 4, "ctx"));
    const R = SN.derive(q), c = SN.CALC4[q.ctx];
    const t = c.t.replace(/(\d+(?:\.\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, f, s) => SCIH(f, [...s].map(ch => ({ "⁻":"-", "⁰":"0", "¹":"1", "²":"2", "³":"3", "⁴":"4", "⁵":"5", "⁶":"6", "⁷":"7", "⁸":"8", "⁹":"9" })[ch]).join("")));
    return { q, cc:"cx", ask:t + (R.sig ? " Give the answer in scientific notation, to 3 significant figures." : " Give the answer in scientific notation."),
      ans:Lv => wls(Lv <= 1 ? 1 : 2) + (Lv <= 1 ? SCIB("Answer: ", c.u) : LINE("Answer:")),
      key:`${expr4(q)} ${R.sig ? "≈" : "="} ${SCIX(R.ans)}${c.u ? " " + c.u : ""}`, why:`About ${dS(R.ans)} ${c.say}.` };
  }
  const expr4 = q => M_(`(${SCIX(q.a)}) ${q.op} (${SCIX(q.b)})`);
  /* ---------- H: how many times bigger? ---------- */
  function wCmp(level, i, o, used){
    const meas = pick(["len", "mass", "time"]);
    const q = fresh(used, keyOf, () => gen(SN, 1, "compare", (q, R) => toF(R.r2) >= 20 && lead(R.xa) !== 0 && lead(R.xb) !== 0 && (level === "sweet" || level === "mild" ? Math.abs(R.k) <= 4 : true), setMeas(meas)));
    const R = SN.derive(q), u = snU(q);
    return { q, cc:"cx", ask:`${cap(R.A.name)} is about ${SCIX(R.xa)}${UN(u)}. ${cap(R.B.name)} is about ${SCIX(R.xb)}${UN(u)}. About how many times ${SN.ADJ[q.m]} is ${R.A.name}? Give the answer to 2 significant figures.`,
      ans:Lv => (Lv === 0 ? `<div class="ptAns ind"><span class="wd">Front numbers ÷:</span>${BX("")}<span class="wd">Steps of × 10:</span>${BX("s")}</div>` : wls(1)) + LINE("About", " times"),
      key:`About ${NUMH(R.r2)} times`, why:`${NUMH(frontOf(R.xa))} ÷ ${NUMH(frontOf(R.xb))}, and ${wordN(Math.abs(R.k))} step${Math.abs(R.k) === 1 ? "" : "s"} of × 10: ${SCIX(R.xa)} ÷ ${SCIX(R.xb)} ≈ ${NUMH(R.r2)}.` };
  }
  /* ---------- I: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const kinds = level === "sweet" || level === "mild" ? ["zeros", "sign", "mult"] : ["zeros", "sign", "mult", "order", "div"];
    const kind = kinds[(i + MSEED) % kinds.length];
    const nm = pick(["Jo", "Ava", "Ben", "Mia", "Kai", "Zoe", "Sam"]);
    const fr = (lo, hi) => mkD(1, String(rnd(lo, hi)).replace(/0$/, "5"), -1);
    if(kind === "zeros"){ const f = fr(11, 98), p = rnd(5, 8), x = pow10(f, p), z = zerosOf(x);
      return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:`${NUMH(x)} = ${SCIH(f, z)}`, bad:true }]), ans:MIS_ANS,
        key:SCIH(f, p), why:`${nm} counted the zeros. The power is how far the first digit travels: ${wordN(p)} places.` }; }
    if(kind === "sign"){ const f = fr(11, 98), p = -rnd(3, 6), x = pow10(f, p);
      return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:`${NUMH(x)} = ${SCIH(f, -p)}`, bad:true }]), ans:MIS_ANS,
        key:SCIH(f, p), why:`${NUMH(x)} is less than 1, so the power is negative.` }; }
    if(kind === "mult"){ const a = rnd(2, 3), b = rnd(2, 3), pa = rnd(2, 5), pb = rnd(3, 6);
      return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:M_(`(${a} × 10${SUPH(pa)}) × (${b} × 10${SUPH(pb)}) = ${a * b} × 10${SUPH(pa * pb)}`), bad:true }]), ans:MIS_ANS,
        key:SCIH(String(a * b), pa + pb), why:`The powers add when you multiply: ${P10H(pa)} × ${P10H(pb)} = ${P10H(pa + pb)}.` }; }
    if(kind === "div"){ const a = rnd(6, 9), b = rnd(2, 3), pa = rnd(4, 9), pb = rnd(2, 5); const fa = D(String(a * b));
      const x = pow10(fa, pa - pb);
      return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:M_(`(${a * b} × 10${SUPH(pa)}) ÷ (${b} × 10${SUPH(pb)}) = ${a} × 10${SUPH(pa + pb)}`), bad:true }]), ans:MIS_ANS,
        key:SCIX(pow10(D(String(a)), pa - pb)), why:`Dividing subtracts the powers: ${P10H(pa)} ÷ ${P10H(pb)} = ${P10H(pa - pb)}.${(a * b) >= 10 ? ` (And ${a * b} × 10${SUPH(pa)} wasn't in scientific notation to start with: that's fine, the answer is.)` : ""}` }; }
    const fa = fr(51, 98), fb = fr(11, 49), pa = -rnd(3, 5), pb = pa + 1;
    return { ask:"Spot the mistake: what went wrong? Then give the right answer.", body:WORKW(nm, [{ h:`${SCIH(fa, pa)} is bigger than ${SCIH(fb, pb)}, because ${dS(fa)} is bigger than ${dS(fb)}.`, bad:true }]), ans:MIS_ANS,
      key:`${SCIH(fb, pb)} is bigger`, why:`The power decides first: ${P10H(pb)} is bigger than ${P10H(pa)}. As decimals, ${NUMH(pow10(fa, pa))} and ${NUMH(pow10(fb, pb))}.` };
  }
  /* ---------- J: fluency ---------- */
  function wFlu(level, i, o, used){
    if(i % 2 === 0){ const q = fresh(used, keyOf, () => gen(SN, 2, pick(["big", "small"]), (q, R) => Math.abs(lead(R.x)) <= (level === "sweet" ? 6 : 9))); const R = SN.derive(q);
      return { q, cc:"flu", flu:true, ask:"", body:`<span class="fluE">${NUMH(R.x)} =</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:SCIX(R.x) }; }
    const q = fresh(used, keyOf, () => gen(SN, 2, "back")); const R = SN.derive(q);
    return { q, cc:"flu", flu:true, ask:"", body:`<span class="fluE">${SCIX(q.x)} =</span>`, ans:() => `<div class="mrow ind"><span class="ln"></span></div>`, key:NUMH(R.x) };
  }

  /* =====================================================================
     THE PAGE: problem types, the worked example, the frame
     ===================================================================== */
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const two = o => o.density === "roomy" ? 1 : 2;
  const full = () => 1;
  const TYPES = [
    { k:"A", col:"#c2410c", bg:"#fff7ed", n:2, title:"The digits travel",
      desc:"A place value strip with the number in it: how many places does the first digit move to reach the ones place? Sweet prints the question; the key draws the move.",
      ex:() => `${NUMH(D("45000"))} = ${SCIH("4.5", 4)}`, head:() => "The digits travel: the point stays still.", cols:full, make:mk(wTravel), card },
    { k:"B", col:"#1d4ed8", bg:"#eff6ff", n:4, title:"Write in scientific notation",
      desc:"Big numbers (Sweet), small ones too (Mild), measurements with a prefix (Medium), and numbers that aren't in scientific notation yet, like 45 × 10³ (Spicy).",
      ex:() => `${NUMH(D("0.00032"))} = ${SCIH("3.2", -4)}`, head:() => "Write in scientific notation: a number from 1 up to 10, × a power of 10.", cols:two, make:mk(wWrite), card },
    { k:"C", col:"#0891b2", bg:"#ecfeff", n:4, title:"Back to a decimal",
      desc:"Positive powers (Sweet), negative powers (Mild), then calculator displays like 2.4E-5 (Medium, Spicy).",
      ex:() => `${SCIH("6.1", -3)} = ${NUMH(D("0.0061"))}`, head:() => "Back to a decimal.", cols:two, make:mk(wBack), card },
    { k:"D", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Prefixes: change the unit",
      desc:"km to m and other steps of three, on a printed prefix line at Sweet and Mild; µ and n, and answers in scientific notation, at Medium and Spicy.",
      ex:() => `${NUMH(D("5"))} km = ${NUMH(D("5000"))} m`, head:() => "Prefixes: each one is a number of steps of × 10.", cols:two, make:mk(wPrefix), card },
    { k:"E", col:"#334155", bg:"#f8fafc", n:2, title:"Put them in order",
      desc:"Four numbers: the power first, then the front number. Negative powers at Mild, some written as decimals at Medium, real measurements at Spicy.",
      ex:() => `${SCIH("3", 2)} &lt; ${SCIH("1.5", 3)}`, head:() => "Put them in order: the power decides first.", cols:two, make:mk(wOrder), card },
    { k:"F", col:"#15803d", bg:"#f0fdf4", n:4, title:"Multiply and divide",
      desc:"Front numbers multiply (or divide), the powers add (or subtract). Tidying up at Medium; estimate first, then the calculator, at Spicy.",
      ex:() => M_(`(${SCIH("2", 3)}) × (${SCIH("4", 5)})`), head:() => "Multiply and divide: front numbers together, powers together.", cols:two, make:mk(wMul), card },
    { k:"G", col:"#0e7490", bg:"#ecfeff", n:2, title:"In context",
      desc:"Light from the Sun, red blood cells, the Earth and the Moon, a computer chip, a flu virus. Calculator allowed; 3 significant figures where needed.",
      ex:() => `How long does sunlight take?`, head:() => "In context: work it out in scientific notation.", cols:two, make:mk(wCtx), card },
    { k:"H", col:"#9333ea", bg:"#faf5ff", n:1, title:"How many times bigger?",
      desc:"Two real things on the size line: divide the front numbers and count the steps of × 10.",
      ex:() => `A hair and a red blood cell`, head:() => "How many times bigger? Divide, and count the steps.", cols:two, make:mk(wCmp), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Counting the zeros, the wrong sign on the power, multiplying the powers (Sweet, Mild); subtracting the wrong way, ordering by the front number (Medium, Spicy).",
      ex:() => `${NUMH(D("450000"))} = ${SCIH("4.5", 4)}?`, head:() => "Spot the mistake: what went wrong? Then give the right answer.", cols:two, make:mk(wMis), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:12, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Write in scientific notation and back, answer only. Good as a warm-up page on its own.",
      ex:() => `${NUMH(D("72000"))} = ____`, head:() => "Fluency.", cols:o => o.density === "tight" ? 3 : 2, make:mk(wFlu), card }
  ];
  function example(){
    const x = D("45000");
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exFig">${pvSVG(x, { key:true })}</div><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">the digits travel, the point stays still</span></div>`
      + `<div class="exLine"><span class="k">THE NUMBER</span>${NUMH(x)}&ensp;${W("the first digit, 4, is in the 10⁴ place")}</div>`
      + `<div class="exLine"><span class="k">FROM 1 TO 10</span>${W("the 4 travels 4 places to the right, to the ones place:")} ${NUMH("4.5")}</div>`
      + `<div class="exLine"><span class="k">THE POWER</span>${W("it travelled 4 places, so")}&ensp;${NUMH(x)} = ${SCIH("4.5", 4)}&ensp;${W("(a number less than 1 has a negative power)")}</div></div></div>`;
  }
  const LV_ = [
    { k:"sweet",  name:"Sweet",  ex:"big numbers, km to m", cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:"small numbers, µ, ÷", cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:"prefixes, tidy up, E", cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:"estimate, context, 3 s.f.", cls:"spicy",  col:"#dc2626" }
  ];
  startPage({ title:"Scientific Notation", paper:"Numbers of Any Magnitude: Scientific Notation", code:"Stage 5 · MA5-MAG-C-01",
    types:TYPES, levels:LV_, example,
    yourTurn:n => [
      `Find something very big and something very small (look it up). Write both sizes in scientific notation, then say how many times bigger one is.`,
      `Why is ${SCIH("45", 3)} not scientific notation? Write it correctly.`,
      `Make up a "spot the mistake" question about scientific notation for a partner, with the answer.`,
      `Which is bigger, ${SCIH("9", -4)} or ${SCIH("1", -3)}? Explain on a number line.`,
      `Write three numbers in scientific notation that are between ${NUMH(D("0.001"))} and ${NUMH(D("0.01"))}.`
    ][n % 5],
    api:{ wTravel, wWrite, wBack, wPrefix, wOrder, wMul, wCtx, wCmp, wMis, wFlu, pvSVG, preSVG } });
