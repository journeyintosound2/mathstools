  /* =====================================================================
     SIMPLE INTEREST — WORKSHEET CREATOR: the question bank (2026-12-06)
     MA5-FIN-C-01 "Solve problems involving simple interest", built beside the
     Simple Interest teaching tool (interactive-tools/stage-5/number/simple-interest/)
     and its Student Quiz. Money is kept in CENTS throughout; rates are percentages.

     The tool's idea runs through the paper: simple interest is TWO proportional
     relationships. A percentage of the principal gives one year's interest; that
     amount is then repeated for every year (or month). The formula I = PRN is both
     in one line.

     Every key reason is written as checkable equations: eq()/eqm() wrap each one
     in <span class="eqn">, and the automated check re-evaluates every one of them
     (× ÷ + −, fractions, %, $ and commas), so the key cannot carry a wrong sum.
     Every question is built from its answer's parts, never searched for.
     ===================================================================== */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const MINUS = "−", X = "×", DV = "÷";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const fc = c => Math.abs(c - Math.round(c)) > 1e-6;          /* has a part of a cent */
  function $c(c){ const neg = c < -1e-9; c = Math.abs(Math.round(c)); const d = Math.floor(c / 100), r = c % 100;
    return (neg ? MINUS : "") + "$" + d.toLocaleString("en-AU") + (r ? "." + String(r).padStart(2, "0") : ""); }
  const ansM = c => $c(c) + (fc(c) ? ' <small class="nc">to the nearest cent</small>' : "");
  const FR = { 0.25:"¼", 0.5:"½", 0.75:"¾" };
  function fh(h){ const w = Math.floor(h + 1e-9), f = Math.round((h - w) * 1000) / 1000; if(!f) return String(w); if(FR[f]) return (w ? w : "") + FR[f]; return String(Math.round(h * 1000) / 1000); }
  const pct = p => String(Math.round(p * 1000) / 1000) + "%";
  const dc = r => String(+(r / 100).toFixed(5));                /* 6% as 0.06 */
  const eqn = s => `<span class="eqn">${s}</span>`;
  const eq = (...p) => eqn(p.join(" = "));
  const eqm = (lhs, c) => eqn(`${lhs} ${fc(c) ? "≈" : "="} ${$c(c)}`);    /* money: ≈ when it rounds to the cent */
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const plural = (n, w) => `${fh(n)} ${w}${n === 1 ? "" : "s"}`;
  /* m months as years: "1½" where a quarter fits, else a fraction such as 7/12 */
  function yrsS(m){ const y = m / 12; if(Math.abs(y * 4 - Math.round(y * 4)) < 1e-9) return fh(y); const w = Math.floor(m / 12), r = m % 12, g = gcd(r, 12); return (w ? w + " " : "") + `${r / g}/${12 / g}`; }
  const yrsW = m => `${yrsS(m)} ${m > 12 ? "years" : m === 12 ? "year" : "of a year"}`;

  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas",
    "Grace", "Mateo", "Sienna", "Hassan", "Olivia", "Jun", "Aisha", "Ben", "Mei", "Cooper", "Ana", "Billy", "Sana", "Finn", "Leila", "Marco", "Ivy", "Raj"];
  const INV = ["a term deposit", "an investment account", "a savings bond", "a fixed-term investment", "a credit union account", "a government bond"];
  const LOAN = ["to buy a car", "to buy a motorbike", "to buy a laptop", "for home renovations", "to pay for a holiday", "to buy furniture", "to buy a boat", "to buy tools for work", "to buy a caravan", "to put in solar panels", "to pay for a course", "to buy a ute"];
  function person(used){
    if(!used.names || !used.names.length) used.names = shuffle(NAMES);
    return used.names.pop();
  }
  /* numbers by level. Sweet and Mild: one year's interest, and 10%, 5% and 1% of the principal, are whole dollars.
     Medium: any principal in $50s, rates to one decimal place. Spicy: principals in $10s. */
  const PF = [500, 800, 1000, 1200, 1500, 2000, 2400, 2500, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000];
  const RS = [2, 3, 4, 5, 6, 8, 10], RM = [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 7, 9, 12];
  function nums(L, o){
    o = o || {};
    for(let t = 0; t < 400; t++){
      let P, r;
      if(L === "sweet"){ P = 100 * pick(PF); r = pick(o.rates || RS); }
      else if(L === "mild"){ P = 100 * pick(PF); r = pick(o.rates || RM); }
      else if(L === "medium"){ P = 100 * 50 * R(12, 480); r = o.rates ? pick(o.rates) : R(15, 125) / 10; }
      else { P = 100 * 10 * R(80, 3600); r = o.rates ? pick(o.rates) : R(15, 139) / 10; }
      const I1 = P * r / 100;
      if(fc(I1)) continue;
      if((L === "sweet" || L === "mild") && (I1 % 100 || (r % 1 && P % 20000))) continue;
      const T = o.T ? pick(o.T) : L === "sweet" ? R(2, 6) : L === "mild" ? R(2, 8) : R(2, 9);
      return { P, r, T, I1, I:I1 * T, A:P + I1 * T };
    }
    return { P:400000, r:6, T:5, I1:24000, I:120000, A:520000 };
  }
  const invS = (N, n) => `${N} invests <b>${$c(n.P)}</b> in ${pick(INV)} paying <b>${pct(n.r)} p.a.</b> simple interest`;
  const loanS = (N, n) => `${N} borrows <b>${$c(n.P)}</b> ${pick(LOAN)}, at <b>${pct(n.r)} p.a.</b> simple interest`;
  const ctxOf = i => i % 2 === 0 ? "inv" : "loan";
  const stem = (ctx, N, n) => ctx === "inv" ? invS(N, n) : loanS(N, n);
  const earns = ctx => ctx === "inv" ? "earn" : "pay";
  /* one year's interest from the benchmarks 10%, 5% and 1% (the tool's first number line) */
  function benchWhy(P, r){
    const v = p => $c(P * p / 100), w = Math.floor(r + 1e-9), half = r % 1 !== 0, out = [];
    const ten = () => out.push(`10%: ${eq(`${$c(P)} ${DV} 10`, v(10))}`), one = () => out.push(`1%: ${eq(`${$c(P)} ${DV} 100`, v(1))}`);
    const five = () => out.push(`5% is half of 10%: ${eq(`${v(10)} ${DV} 2`, v(5))}`);
    const k1 = k => k > 1 ? `${k} ${X} ${v(1)}` : v(1);
    if(w === 10){ ten(); }
    else if(w === 20){ ten(); out.push(`20%: ${eq(`2 ${X} ${v(10)}`, v(20))}`); }
    else if(w === 15){ ten(); five(); out.push(`15%: ${eq(`${v(10)} + ${v(5)}`, v(15))}`); }
    else if(w === 12 || w === 11 || w === 13){ ten(); one(); out.push(`${w}%: ${eq(`${v(10)} + ${k1(w - 10)}`, v(w))}`); }
    else if(w === 5){ ten(); five(); }
    else if(w >= 1 && w <= 4){ one(); if(w > 1) out.push(`${w}%: ${eq(`${w} ${X} ${v(1)}`, v(w))}`); }
    else if(w === 6 || w === 7){ ten(); five(); one(); out.push(`${w}%: ${eq(`${v(5)} + ${k1(w - 5)}`, v(w))}`); }
    else if(w === 8 || w === 9){ ten(); one(); out.push(`${w}%: ${eq(`${v(10)} ${MINUS} ${k1(10 - w)}`, v(w))}`); }
    else return `${eq(`${dc(r)} ${X} ${$c(P)}`, $c(P * r / 100))}`;
    if(half){ if(!out.some(s => s.startsWith("1%"))) one(); out.push(`${pct(r)}: ${eq(`${v(w)} + ${v(1)} ${DV} 2`, v(r))}`); }
    return out.join("; ") + ".";
  }
  const oneYear = (o, n) => o.pc === "dec" ? eqm(`${dc(n.r)} ${X} ${$c(n.P)}`, n.I1) : eqm(`${pct(n.r)} ${X} ${$c(n.P)}`, n.I1);
  const prn = (n, Ns, I) => eqm(`${$c(n.P)} ${X} ${dc(n.r)} ${X} ${Ns}`, I);

  /* ---------------------------------------------------------- tables (student: blanks; key: green) */
  const B = (ans) => ({ blank:true, ans });
  function tableHTML(rows, opts, key, cls){
    return `<table class="tbl ${cls || ""}">` + rows.map((r, ri) => "<tr>" + r.map((c, ci) => {
      const tag = ri === 0 || ci === 0 ? "th" : "td";
      if(c && c.blank) return key ? `<td class="k">${c.ans}</td>` : '<td class="b"></td>';
      if(c && c.html) return `<${tag}${c.cls ? ` class="${c.cls}"` : ""}>${c.html}</${tag}>`;
      return `<${tag}>${c == null ? "" : c}</${tag}>`;
    }).join("") + "</tr>").join("") + "</table>";
  }

  /* ---------------------------------------------------------- the double number line (mm), like the teaching tool: one line, the first amount above it and the second below it. With three amounts the middle one is written on the line */
  const COL = { pay:"#1d4ed8", hrs:"#0f766e", wk:"#475569", pct:"#b45309", key:"#15803d", tick:"#111827", guide:"#cbd5e1" };
  function nlSVG(o, opts, key, wmm){
    const W = Math.min(wmm, o.w || 172), rows = o.rows, n = rows.length, three = n > 2, end = three ? 10 : 6;
    const padL = 25, padR = 9, x0 = padL, x1 = W - padR, d = three ? 6.7 : 4.9, y0 = d + 3.3;
    const vmax = o.vmax || Math.max(...o.marks.map(m => m.v));
    let xs = o.marks.map(m => x0 + (m.v / vmax) * (x1 - x0 - end));
    const order = o.marks.map((m, i) => i).sort((a, b) => o.marks[a].v - o.marks[b].v);
    let scaled = true;
    for(let k = 1; k < order.length; k++) if(xs[order[k]] - xs[order[k - 1]] < (o.minGap || 17)) scaled = false;
    if(!scaled){ order.forEach((i, k) => { xs[i] = x0 + k / (order.length - 1) * (x1 - x0 - end); }); }
    const H = y0 + d + 3.3 + (three && !scaled ? 2 : 0);
    const bw = opts.bw, cOf = c => bw ? "#111827" : (COL[c] || "#111827");
    const n2 = v => v.toFixed(2);
    let g = "";
    const T = (x, y, s, fill, size, weight, anchor) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size || 3.6)}" fill="${fill}" font-weight="${weight || 700}" text-anchor="${anchor || "middle"}" dominant-baseline="central">${s}</text>`;
    const yOf = r => three ? y0 + (r - 1) * d : y0 + (r ? d : -d);
    g += `<line x1="${n2(x0)}" y1="${n2(y0)}" x2="${n2(x1 + 1)}" y2="${n2(y0)}" stroke="${COL.tick}" stroke-width="0.6"/><polygon points="${n2(x1 + 3)},${n2(y0)} ${n2(x1 + .4)},${n2(y0 - 1.3)} ${n2(x1 + .4)},${n2(y0 + 1.3)}" fill="${COL.tick}"/>`;
    order.forEach(i => { const e = three ? d - 2.6 : 2; g += `<line x1="${n2(xs[i])}" y1="${n2(y0 - e)}" x2="${n2(xs[i])}" y2="${n2(y0 + e)}" stroke="${COL.tick}" stroke-width="0.5"/>`; });
    rows.forEach((r, ri) => {
      const y = yOf(ri);
      g += T(2, y, r.name, cOf(r.c), 2.6, 900, "start");
      o.marks.forEach((m, i) => {
        const lab = m.t[ri]; if(lab == null || lab === "") return;
        const words = lab.blank ? lab.ans : lab, on = three && ri === 1 && (key || !lab.blank) ? `<rect x="${n2(xs[i] - String(words).length * 3.5 * .31 - .8)}" y="${n2(y - 2.4)}" width="${n2(String(words).length * 3.5 * .62 + 1.6)}" height="4.8" fill="#fff"/>` : "";      /* a word on the line has a white patch behind it */
        if(lab.blank){
          if(key) g += on + T(xs[i], y, esc(lab.ans), COL.key, 3.5, 800);
          else g += `<rect x="${n2(xs[i] - 8)}" y="${n2(y - 2.9)}" width="16" height="5.8" rx="1" fill="#fff" stroke="#111827" stroke-width="0.35"/>`;
        } else g += on + T(xs[i], y, esc(lab), cOf(r.c), 3.5, 700);
      });
    });
    if(!scaled) g += three ? T(x1 + 3, H - 1.3, "not to scale", "#94a3b8", 2.2, 800, "end") : T(2, y0, "not to scale", "#94a3b8", 2.2, 800, "start");
    return `<svg class="nl" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm" font-family="Inter, Arial, sans-serif">${g}</svg>`;
  }
  /* the tool's two relationships, one under the other */
  const twoLines = (a, b) => (op, key, w) => `<div class="nl2"><div class="nlCap c1">1&nbsp; A percentage of the principal</div>${nlSVG(a, op, key, w)}<div class="nlCap c2">2&nbsp; Interest over time</div>${nlSVG(b, op, key, w)}</div>`;

  /* ---------------------------------------------------------- graphs (mm): squares, labelled axes, lines */
  function graphSVG(o, opts, key){
    const cols = Math.round(o.xMax / o.xUnit), rows = Math.round(o.yMax / o.yUnit);
    const padL = 15, padB = 11, padT = 6, padR = 4;
    const s = Math.min((o.wmm - padL - padR) / cols, (o.hmm - padB - padT) / rows);
    const W = padL + cols * s + padR, H = padT + rows * s + padB;
    const X0 = padL, Y0 = padT + rows * s;
    const xm = v => X0 + v / o.xUnit * s, ym = v => Y0 - v / o.yUnit * s;
    const n2 = v => v.toFixed(2), bw = opts.bw;
    let g = "";
    const T = (x, y, str, fill, size, weight, anchor) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size || 2.7)}" fill="${fill}" font-weight="${weight || 700}" text-anchor="${anchor || "middle"}" dominant-baseline="central">${str}</text>`;
    for(let i = 0; i <= cols; i++){ const major = i % (o.xEvery || 1) === 0; g += `<line x1="${n2(X0 + i * s)}" y1="${n2(padT)}" x2="${n2(X0 + i * s)}" y2="${n2(Y0)}" stroke="${major ? "#b6c0cc" : "#e2e8f0"}" stroke-width="${major ? .3 : .22}"/>`; }
    for(let j = 0; j <= rows; j++){ const major = j % (o.yEvery || 1) === 0; g += `<line x1="${n2(X0)}" y1="${n2(Y0 - j * s)}" x2="${n2(X0 + cols * s)}" y2="${n2(Y0 - j * s)}" stroke="${major ? "#b6c0cc" : "#e2e8f0"}" stroke-width="${major ? .3 : .22}"/>`; }
    g += `<line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0 + cols * s + 2)}" y2="${n2(Y0)}" stroke="#111827" stroke-width="0.5"/>`;
    g += `<line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0)}" y2="${n2(padT - 2)}" stroke="#111827" stroke-width="0.5"/>`;
    for(let i = 0; i <= cols; i += (o.xEvery || 1)) g += T(X0 + i * s, Y0 + 2.6, (o.fx || String)(i * o.xUnit), "#111827", 2.6, 700);
    for(let j = (o.yEvery || 1); j <= rows; j += (o.yEvery || 1)) g += T(X0 - 1.2, Y0 - j * s, (o.fy || String)(j * o.yUnit), "#111827", 2.5, 700, "end");
    g += T(X0 - 1.2, Y0, "0", "#111827", 2.5, 700, "end");
    g += T(X0 + cols * s / 2, Y0 + 7, o.xName, "#374151", 2.8, 900);
    g += T(X0 + 1, padT - 3.4, o.yName, "#374151", 2.8, 900, "start");
    (o.lines || []).forEach(L => {
      if(L.keyOnly && !key) return;
      const col = L.keyOnly ? COL.key : bw ? "#111827" : (L.col || COL.pay);
      g += `<polyline points="${L.pts.map(p => n2(xm(p[0])) + "," + n2(ym(p[1]))).join(" ")}" fill="none" stroke="${col}" stroke-width="${L.w || .7}"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.name){ const [lx, ly] = L.nameAt; g += T(xm(lx), ym(ly), L.name, col, 2.7, 900, L.anchor || "middle"); }
    });
    (o.dots || []).forEach(d => { if(d.keyOnly && !key) return; g += `<circle cx="${n2(xm(d[0]))}" cy="${n2(ym(d[1]))}" r="0.9" fill="${d.keyOnly ? COL.key : "#111827"}"/>`; });
    return `<svg class="graph" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm" font-family="Inter, Arial, sans-serif">${g}</svg>`;
  }
  const fy$ = v => "$" + v.toLocaleString("en-AU");

  /* ---------------------------------------------------------- parts */
  /* a part: { lab, ask, ansLab, pre, unit, work, lines, ans, why, val, vk } — vk "$" (cents), "n" (number) or "t" (words) */
  const P$ = (lab, ask, c, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"$", ans:ansM(c), why, val:c, vk:"$", work:1 }, o || {});
  const PN = (lab, ask, v, unit, why, o) => Object.assign({ lab, ask, ansLab:"", unit, ans:`${fh(v)} ${unit}`, why, val:v, vk:"n", work:1 }, o || {});
  const PR = (lab, ask, r, why, o) => Object.assign({ lab, ask, ansLab:"", unit:"% p.a.", ans:`${pct(r)} p.a.`, why, val:r, vk:"n", work:1 }, o || {});
  const PT = (lab, ask, ans, why, o) => Object.assign({ lab, ask, ansLab:null, lines:2, ans, why, vk:"t", work:0 }, o || {});
  const labs = "abcdefg";
  const L_ = i => `(${labs[i]})`;
  function withLabs(parts){ if(parts.length > 1) parts.forEach((p, i) => { p.lab = L_(i); }); else parts[0].lab = ""; return parts; }
  const one = (text, part) => ({ text, parts:withLabs([part]) });

  /* =====================================================================
     A  A PERCENTAGE OF THE PRINCIPAL — one year's interest
     ===================================================================== */
  function qPercent(L, i, o, used){
    const N = person(used), ctx = ctxOf(i), bench = o.pc !== "dec";
    if(L === "sweet"){
      const n = nums("sweet", { rates:[2, 3, 4, 5, 6, 8] }), w = n.r;
      const text = `${stem(ctx, N, n)}.`;
      if(!bench) return { full:true, pc:2, text, parts:withLabs([
        PN("", `Write ${pct(w)} as a decimal.`, w / 100, "", eq(`${w} ${DV} 100`, dc(w)), { ans:dc(w), unit:"" }),
        P$("", `Find the interest for <b>one year</b>.`, n.I1, eqm(`${dc(w)} ${X} ${$c(n.P)}`, n.I1)) ]) };
      if(w <= 4) return { full:true, pc:2, text, parts:withLabs([
        P$("", `Find <b>1%</b> of ${$c(n.P)}.`, n.P / 100, eq(`${$c(n.P)} ${DV} 100`, $c(n.P / 100))),
        P$("", `Now find <b>${pct(w)}</b> of ${$c(n.P)}: the interest for <b>one year</b>.`, n.I1, benchWhy(n.P, w)) ]) };
      return { full:true, pc:3, text, parts:withLabs([
        P$("", `Find <b>10%</b> of ${$c(n.P)}.`, n.P / 10, eq(`${$c(n.P)} ${DV} 10`, $c(n.P / 10))),
        P$("", `Find <b>1%</b> of ${$c(n.P)}.`, n.P / 100, eq(`${$c(n.P)} ${DV} 100`, $c(n.P / 100))),
        P$("", `Now find <b>${pct(w)}</b> of ${$c(n.P)}: the interest for <b>one year</b>.`, n.I1, benchWhy(n.P, w)) ]) };
    }
    if(L === "mild"){
      const n = nums("mild");
      return { full:true, pc:2, text:`${stem(ctx, N, n)}.`, parts:withLabs([
        bench ? P$("", `Find <b>1%</b> of ${$c(n.P)}, then <b>0.5%</b>.`, n.P / 200, `${eq(`${$c(n.P)} ${DV} 100`, $c(n.P / 100))}; ${eq(`${$c(n.P / 100)} ${DV} 2`, $c(n.P / 200))}.`, { ans:`1%: ${$c(n.P / 100)}; 0.5%: ${$c(n.P / 200)}`, ansLab:"" })
              : PN("", `Write ${pct(n.r)} as a decimal.`, n.r / 100, "", eq(`${n.r} ${DV} 100`, dc(n.r)), { ans:dc(n.r), unit:"" }),
        P$("", `How much interest does ${N} ${earns(ctx)} in <b>one year</b>?`, n.I1, bench ? benchWhy(n.P, n.r) : eqm(`${dc(n.r)} ${X} ${$c(n.P)}`, n.I1)) ]) };
    }
    if(L === "medium"){
      const n = nums("medium");
      return one(`${stem(ctx, N, n)}. How much interest does ${N} ${earns(ctx)} in <b>one year</b>?`,
        P$("", "", n.I1, `${pct(n.r)} is ${eq(`${n.r} ${DV} 100`, dc(n.r))}. ${eqm(`${dc(n.r)} ${X} ${$c(n.P)}`, n.I1)}.`, { ansLab:"Interest =" }));
    }
    /* spicy: a month's or a quarter's interest; or which of two earns more in a year */
    if(i % 2 === 0){
      const per = pick(["month", "quarter"]), P = 100 * 10 * R(80, 2400), r = per === "month" ? R(4, 19) / 10 : R(8, 32) / 10, I1 = P * r / 100;
      return { full:true, pc:2, text:`${N} ${ctx === "inv" ? "invests" : "borrows"} <b>${$c(P)}</b> at <b>${pct(r)} per ${per}</b> simple interest.`,
        parts:withLabs([ P$("", `How much interest is ${ctx === "inv" ? "earned" : "charged"} each ${per}?`, I1, eqm(`${dc(r)} ${X} ${$c(P)}`, I1)),
          PR("", `What is this rate as a percentage <b>per annum</b>?`, r * (per === "month" ? 12 : 4), `A year is ${per === "month" ? "12 months" : "4 quarters"}: ${eq(`${per === "month" ? 12 : 4} ${X} ${pct(r)}`, pct(r * (per === "month" ? 12 : 4)))}.`) ]) };
    }
    const a = nums("spicy"), b = nums("spicy");
    if(Math.abs(a.I1 - b.I1) < 100 || b.P < a.P * .6 || b.P > a.P * 1.6 || a.P === b.P || (a.P > b.P) === (a.r > b.r)) return qPercent(L, i, o, used);
    const more = a.I1 > b.I1 ? "the first" : "the second";
    return { full:true, pc:3, text:`${N} can invest <b>${$c(a.P)}</b> at <b>${pct(a.r)} p.a.</b>, or <b>${$c(b.P)}</b> at <b>${pct(b.r)} p.a.</b> Both pay simple interest.`,
      parts:withLabs([ P$("", "Find one year's interest on the first.", a.I1, eqm(`${dc(a.r)} ${X} ${$c(a.P)}`, a.I1)),
        P$("", "Find one year's interest on the second.", b.I1, eqm(`${dc(b.r)} ${X} ${$c(b.P)}`, b.I1)),
        P$("", "Which earns more in a year, and by how much?", Math.abs(a.I1 - b.I1), `${more[0].toUpperCase() + more.slice(1)}: ${eq(`${$c(Math.max(a.I1, b.I1))} ${MINUS} ${$c(Math.min(a.I1, b.I1))}`, $c(Math.abs(a.I1 - b.I1)))}.`, { ans:`${more[0].toUpperCase() + more.slice(1)}, by ${$c(Math.abs(a.I1 - b.I1))}` }) ]) };
  }

  /* =====================================================================
     B  THE NUMBER LINES — the tool's two relationships, to fill in
     ===================================================================== */
  const ROWS_P = [{ name:"DOLLARS", c:"pay" }, { name:"PERCENT", c:"pct" }];
  const ROWS_T = [{ name:"INTEREST", c:"pay" }, { name:"YEARS", c:"hrs" }];
  /* the percent line's marks for a rate: the benchmarks it is built from */
  function pctMarks(P, r){
    const w = Math.floor(r + 1e-9), set = new Set([0, 100, r]);
    if(w === 5 || w === 6 || w === 7 || w === 15){ set.add(10); set.add(5); }
    if(w >= 8 && w !== 15) set.add(10);
    if((w >= 1 && w <= 4) || w === 6 || w === 7 || w === 8 || w === 9 || w >= 11 && w !== 15 && w !== 20 || r % 1) set.add(1);
    if(r % 1 && w > 1) set.add(w);
    return [...set].sort((a, b) => a - b).map(p => ({ v:p, t:[p === 0 ? "$0" : p === 100 ? $c(P) : B($c(P * p / 100)), p === 0 ? "0" : pct(p)] }));
  }
  function qLines(L, i, o, used){
    const N = person(used), ctx = ctxOf(i);
    if(L === "sweet" || L === "mild"){
      const n = nums(L, { T:L === "sweet" ? [2, 3, 4, 6, 7] : [5, 8, 9, 12, 15, 20] }), T = n.T;
      const big = T > 10, stones = big ? [1, 10, T] : [1, T, 10];
      const tm = [{ v:0, t:["$0", "0"] }].concat([...new Set(stones)].sort((a, b) => a - b).map(v => ({ v, t:[B($c(v * n.I1)), plural(v, "year")] })));
      const far = big ? 2 * T : 20;
      return { full:true, pc:2, text:`${stem(ctx, N, n)} for <b>${T} years</b>.`,
        fig:twoLines({ rows:ROWS_P, marks:pctMarks(n.P, n.r), w:172 }, { rows:ROWS_T, marks:tm, w:172 }),
        parts:withLabs([ PT("", `Fill in the first line: one year's interest.`, `${pct(n.r)} of ${$c(n.P)} is ${$c(n.I1)}`, benchWhy(n.P, n.r), { lines:0 }),
          PT("", `Copy it to 1 year on the second line; fill in the rest.`, [...new Set(stones)].sort((a, b) => a - b).map(v => `${plural(v, "year")} → ${$c(v * n.I1)}`).join("; "), [...new Set(stones)].filter(v => v > 1).sort((a, b) => a - b).map(v => eq(`${v} ${X} ${$c(n.I1)}`, $c(v * n.I1))).join("; ") + ".", { lines:0 }),
          PN("", `How many years for the interest to reach <b>${$c(far * n.I1)}</b>?`, far, "years", eq(`${$c(far * n.I1)} ${DV} ${$c(n.I1)}`, String(far)), { work:0 }),
          PT("", `Explain how you went from 1 year to ${T} years.`, T <= 4 ? `Multiply above and below by ${T}.` : T === 5 ? "× 10, then halve both lines." : T < 10 ? `× 10, then take away ${plural(10 - T, "year")}'s interest (or × ${T}).` : T % 10 === 0 ? `× 10, then × ${T / 10}.` : `× 10, then add ${plural(T - 10, "year")}'s interest.`, `Check: ${eq(`${T} ${X} ${$c(n.I1)}`, $c(n.I))}.`, { lines:1 }) ]) };
    }
    if(L === "medium"){
      const m = pick(i % 2 === 0 ? [18, 30, 6, 9, 15] : [7, 10, 5, 4, 8]), n = nums("mild", { rates:[4, 5, 6, 8, 9, 12, 3] });
      if(n.I1 % 1200) return qLines(L, i, o, used);              /* a month's interest in whole dollars */
      const ROWS3 = [{ name:"INTEREST", c:"pay" }, { name:"YEARS", c:"hrs" }, { name:"MONTHS", c:"wk" }];
      const pts = m === 6 ? [6, 12] : m === 18 || m === 30 ? [6, 12, m] : m === 9 || m === 15 ? [3, 12, m] : [1, m, 12];
      const mk = v => ({ v, t:[B($c(n.I1 * v / 12)), v === 12 ? "1" : v % 3 === 0 ? fh(v / 12) : "", `${v}`] });
      const marks = [{ v:0, t:["$0", "0", "0"] }].concat(pts.slice().sort((a, b) => a - b).map(mk));
      const I = n.I1 * m / 12;
      return { full:true, pc:2, text:`${stem(ctx, N, n)} for <b>${m} months</b>. The rate is for a year, so months get a line of their own: 12 months sit under 1 year.`,
        fig:twoLines({ rows:ROWS_P, marks:pctMarks(n.P, n.r), w:172 }, { rows:ROWS3, marks, w:172 }),
        parts:withLabs([ PT("", "Fill in the first line: one year's interest.", $c(n.I1), benchWhy(n.P, n.r), { lines:0 }),
          PT("", "Fill in the boxes on the second line.", marks.slice(1).map(k => `${k.v} months → ${$c(n.I1 * k.v / 12)}`).join("; "), marks.slice(1).map(k => eq(`${$c(n.I1)} ${X} ${k.v} ${DV} 12`, $c(n.I1 * k.v / 12))).join("; ") + ".", { lines:0 }),
          P$("", `Find the interest for ${m} months.`, I, `${m} months is ${yrsW(m)}: ${eq(`${$c(n.I1)} ${X} ${m} ${DV} 12`, $c(I))}.`, { work:0 }),
          PT("", `What fraction of a year is ${m} months?`, yrsW(m), eq(`${m} ${DV} 12`, yrsS(m)) + ".", { lines:1 }) ]) };
    }
    /* spicy: a monthly rate with years underneath; or working backwards on the lines */
    if(i % 2 === 0){
      const r = pick([.5, 1, 1.5, 2]), P = 100 * pick(PF.filter(p => p % 200 === 0)), T = R(2, 4), I1 = P * r / 100;
      const ROWS3 = [{ name:"INTEREST", c:"pay" }, { name:"MONTHS", c:"hrs" }, { name:"YEARS", c:"wk" }];
      const marks = [{ v:0, t:["$0", "0", "0"] }, { v:1, t:[B($c(I1)), "1", ""] }, { v:12, t:[B($c(12 * I1)), "12", "1"] }, { v:12 * T, t:[B($c(12 * T * I1)), B(String(12 * T)), String(T)] }];
      const pm = [{ v:0, t:["$0", "0"] }, { v:r, t:[B($c(I1)), pct(r)] }, { v:1, t:[r === 1 ? null : B($c(P / 100)), r === 1 ? null : "1%"] }, { v:100, t:[$c(P), "100%"] }].filter(k => k.t[0] !== null);
      return { full:true, pc:2, text:`${N} ${ctx === "inv" ? "invests" : "borrows"} <b>${$c(P)}</b> at <b>${pct(r)} per month</b> simple interest for <b>${T} years</b>. The rate is for a month, so the years get a line of their own.`,
        fig:twoLines({ rows:ROWS_P, marks:pm, w:172 }, { rows:ROWS3, marks, w:172 }),
        parts:withLabs([ PT("", "Fill in the first line: one month's interest.", $c(I1), eq(`${dc(r)} ${X} ${$c(P)}`, $c(I1)) + ".", { lines:0 }),
          PT("", "Fill in the boxes on the second line.", `12 months → ${$c(12 * I1)}; ${12 * T} months → ${$c(12 * T * I1)}`, `${eq(`12 ${X} ${$c(I1)}`, $c(12 * I1))}; ${eq(`${T} ${X} 12`, String(12 * T))} months; ${eq(`${12 * T} ${X} ${$c(I1)}`, $c(12 * T * I1))}.`, { lines:0 }),
          PR("", `What yearly rate is the same as ${pct(r)} per month?`, 12 * r, eq(`12 ${X} ${pct(r)}`, pct(12 * r)) + ".", { work:0 }),
          P$("", `Check the ${T} years' interest with that yearly rate.`, 12 * T * I1, eq(`${dc(12 * r)} ${X} ${$c(P)} ${X} ${T}`, $c(12 * T * I1)), { work:0 }) ]) };
    }
    const n = nums("mild", { rates:[3, 4, 6, 7, 8, 9, 12], T:[3, 4, 5, 6, 8] }), T = n.T;
    const tm = [{ v:0, t:["$0", "0"] }, { v:1, t:[B($c(n.I1)), "1 year"] }, { v:T, t:[$c(n.I), `${T} years`] }];
    const pm = [{ v:0, t:["$0", "0"] }, { v:1, t:[B($c(n.P / 100)), "1%"] }, { v:n.r, t:[B($c(n.I1)), B(pct(n.r))] }, { v:100, t:[$c(n.P), "100%"] }];
    return { full:true, pc:2, text:`<b>Working backwards.</b> ${N} ${ctx === "inv" ? "invests" : "borrows"} <b>${$c(n.P)}</b> for <b>${T} years</b> and ${earns(ctx)}s <b>${$c(n.I)}</b> simple interest. Use the double number lines to find the interest rate. This time, start with the time lines.`,
      fig:(op, key, w) => `<div class="nl2"><div class="nlCap c2">1&nbsp; Interest over time</div>${nlSVG({ rows:ROWS_T, marks:tm, w:172 }, op, key, w)}<div class="nlCap c1">2&nbsp; A percentage of the principal</div>${nlSVG({ rows:ROWS_P, marks:pm, w:172 }, op, key, w)}</div>`,
      parts:withLabs([ P$("", "Fill in the first line: one year's interest.", n.I1, eq(`${$c(n.I)} ${DV} ${T}`, $c(n.I1)), { work:0 }),
        PR("", "Fill in the second line: the rate per annum.", n.r, `1% is ${eq(`${$c(n.P)} ${DV} 100`, $c(n.P / 100))}, and ${eq(`${$c(n.I1)} ${DV} ${$c(n.P / 100)}`, String(n.r))}, so ${pct(n.r)} p.a.`, { work:0 }) ]) };
  }

  /* =====================================================================
     C  SIMPLE INTEREST — whole years (and half years): I = PRN
     ===================================================================== */
  function qInterest(L, i, o, used){
    const N = person(used), ctx = ctxOf(i);
    if(L === "sweet"){
      const n = nums("sweet");
      if(i % 2 === 0) return { full:true, pc:2, text:`${stem(ctx, N, n)} for <b>${n.T} years</b>.`, parts:withLabs([
        P$("", `Find the interest for one year.`, n.I1, o.pc === "dec" ? eqm(`${dc(n.r)} ${X} ${$c(n.P)}`, n.I1) : benchWhy(n.P, n.r)),
        P$("", `Find the interest for ${n.T} years.`, n.I, eq(`${n.T} ${X} ${$c(n.I1)}`, $c(n.I))) ]) };
      return one(`${stem(ctx, N, n)} for <b>${n.T} years</b>. How much interest does ${N} ${earns(ctx)}?`,
        P$("", "", n.I, `${oneYear(o, n)} each year; ${eq(`${n.T} ${X} ${$c(n.I1)}`, $c(n.I))}.`, { ansLab:"Interest =", work:2 }));
    }
    if(L === "mild"){
      const half = i % 3 === 2, n = nums("mild", half ? { T:[1.5, 2.5, 3.5, 4.5] } : null), Ts = half ? `${fh(n.T)} years` : `${n.T} years`;
      if(half && fc(n.I)) return qInterest(L, i, o, used);
      return one(`${stem(ctx, N, n)} for <b>${Ts}</b>. How much interest does ${N} ${earns(ctx)}?`,
        P$("", "", n.I, `${oneYear(o, n)} each year; ${eqm(`${fh(n.T)} ${X} ${$c(n.I1)}`, n.I)}.`, { ansLab:"Interest =", work:2 }));
    }
    if(L === "medium"){
      const n = nums("medium");
      if(i % 2 === 0) return one(`${stem(ctx, N, n)} for <b>${n.T} years</b>. Use <i>I</i> = <i>PRN</i> to find the interest.`,
        P$("", "", n.I, `<i>P</i> = ${$c(n.P)}, <i>R</i> = ${dc(n.r)}, <i>N</i> = ${n.T}: ${prn(n, n.T, n.I)}.`, { ansLab:"<i>I</i> =", work:2 }));
      return { full:true, pc:3, text:`${stem(ctx, N, n)} for <b>${n.T} years</b>.`, parts:withLabs([
        PT("", "Write down <i>P</i>, <i>R</i> (as a decimal) and <i>N</i>.", `P = ${$c(n.P)}, R = ${dc(n.r)}, N = ${n.T}`, `${pct(n.r)} as a decimal: ${eq(`${n.r} ${DV} 100`, dc(n.r))}.`, { lines:1 }),
        P$("", "Find the interest for one year.", n.I1, eqm(`${dc(n.r)} ${X} ${$c(n.P)}`, n.I1)),
        P$("", `Find the interest for ${n.T} years.`, n.I, prn(n, n.T, n.I)) ]) };
    }
    /* spicy: a longer or a larger investment; how the interest changes when a quantity doubles */
    const n = nums("spicy", { T:[3, 4, 5, 6, 8, 10, 12] });
    if(i % 2 === 0) return { full:true, pc:3, text:`${stem(ctx, N, n)} for <b>${n.T} years</b>.`, parts:withLabs([
      P$("", "Find the simple interest.", n.I, prn(n, n.T, n.I)),
      P$("", `What would the interest be if the time were <b>doubled</b> to ${2 * n.T} years?`, 2 * n.I, `Twice the time, twice the interest: ${eqm(`2 ${X} ${$c(n.I)}`, 2 * n.I)}.`),
      PT("", "What happens to the interest if the principal is doubled as well? Explain.", "It doubles again: four times the first answer.", `Interest is in proportion to the principal and to the time: ${eqm(`4 ${X} ${$c(n.I)}`, 4 * n.I)}.`, { lines:2 }) ]) };
    const n2 = nums("spicy", { T:[2, 3, 4, 5, 6] });
    return { full:true, pc:3, text:`${N} splits some savings between two simple interest investments: <b>${$c(n.P)}</b> at <b>${pct(n.r)} p.a.</b> for <b>${n.T} years</b>, and <b>${$c(n2.P)}</b> at <b>${pct(n2.r)} p.a.</b> for <b>${n2.T} years</b>.`,
      parts:withLabs([ P$("", "Find the interest on the first.", n.I, prn(n, n.T, n.I)), P$("", "Find the interest on the second.", n2.I, prn(n2, n2.T, n2.I)),
        P$("", "Find the total interest earned.", n.I + n2.I, eq(`${$c(n.I)} + ${$c(n2.I)}`, $c(n.I + n2.I))) ]) };
  }

  /* =====================================================================
     D  MONTHS, DAYS AND OTHER RATE PERIODS — the time must match the rate
     ===================================================================== */
  function qTimeUnits(L, i, o, used){
    const N = person(used), ctx = ctxOf(i);
    const kinds = { sweet:["m6", "m18"], mild:["m18", "mq", "perMonth", "m6"], medium:["mAny", "perMonthYears", "perQuarter", "mAny"], spicy:["days", "mAny", "weeks", "perMonthYears"] }[L];
    const k = kinds[i % kinds.length];
    if(k === "m6" || k === "m18" || k === "mq"){
      const m = k === "m6" ? 6 : k === "m18" ? pick([18, 30]) : pick([3, 9, 15]);
      const n = nums(L === "sweet" ? "sweet" : "mild", L === "sweet" ? { rates:[4, 6, 8, 10] } : null), I = n.I1 * m / 12;
      if(I % 100) return qTimeUnits(L, i, o, used);
      return { full:true, pc:3, text:`${stem(ctx, N, n)} for <b>${m} months</b>.`, parts:withLabs([
        PN("", `Write ${m} months in years.`, m / 12, "", eq(`${m} ${DV} 12`, yrsS(m)), { ans:yrsW(m), unit:"years" }),
        P$("", "Find the interest for one year.", n.I1, oneYear(o, n)),
        P$("", `Find the interest for ${m} months.`, I, eq(`${yrsS(m)} ${X} ${$c(n.I1)}`, $c(I))) ]) };
    }
    if(k === "perMonth"){
      const r = pick([.5, 1, 1.5, 2]), P = 100 * pick(PF.filter(p => p % 200 === 0)), m = R(3, 11), I1 = P * r / 100;
      return { full:true, pc:2, text:`${N} ${ctx === "inv" ? "invests" : "borrows"} <b>${$c(P)}</b> at <b>${pct(r)} per month</b> simple interest for <b>${m} months</b>.`, parts:withLabs([
        P$("", "Find the interest for one month.", I1, eq(`${dc(r)} ${X} ${$c(P)}`, $c(I1))),
        P$("", `Find the interest for ${m} months.`, I1 * m, eq(`${m} ${X} ${$c(I1)}`, $c(I1 * m))) ]) };
    }
    if(k === "mAny"){
      const m = pick(L === "spicy" ? [7, 11, 14, 20, 22, 28, 34] : [7, 10, 5, 14, 20, 8, 4]), n = nums(L), I = n.I1 * m / 12;
      return one(`${stem(ctx, N, n)} for <b>${m} months</b>. How much interest does ${N} ${earns(ctx)}?${fc(I) ? " Give your answer to the nearest cent." : ""}`,
        P$("", "", I, `${m} months is ${yrsW(m)}. ${eqm(`${$c(n.P)} ${X} ${dc(n.r)} ${X} ${m} ${DV} 12`, I)}.`, { ansLab:"Interest =", work:2 }));
    }
    if(k === "perMonthYears"){
      const r = R(4, 19) / 10, P = 100 * 50 * R(12, 300), T = R(2, 5), I1 = P * r / 100, I = I1 * 12 * T;
      return { full:true, pc:2, text:`${N} ${ctx === "inv" ? "invests" : "borrows"} <b>${$c(P)}</b> at <b>${pct(r)} per month</b> simple interest for <b>${T} years</b>.`, parts:withLabs([
        PN("", `How many months is ${T} years?`, 12 * T, "months", eq(`${T} ${X} 12`, String(12 * T))),
        P$("", `Find the interest for the ${T} years.`, I, `${eqm(`${dc(r)} ${X} ${$c(P)}`, I1)} a month; ${eqm(`${12 * T} ${X} ${$c(I1)}`, I)}.`, { work:2 }) ]) };
    }
    if(k === "perQuarter"){
      const r = R(8, 30) / 10, P = 100 * 50 * R(12, 300), T = R(2, 4), I1 = P * r / 100, I = I1 * 4 * T;
      return { full:true, pc:2, text:`${N} ${ctx === "inv" ? "invests" : "borrows"} <b>${$c(P)}</b> at <b>${pct(r)} per quarter</b> simple interest for <b>${T} years</b>. (A quarter is 3 months.)`, parts:withLabs([
        PN("", `How many quarters are in ${T} years?`, 4 * T, "quarters", eq(`${T} ${X} 4`, String(4 * T))),
        P$("", `Find the interest for the ${T} years.`, I, `${eqm(`${dc(r)} ${X} ${$c(P)}`, I1)} a quarter; ${eqm(`${4 * T} ${X} ${$c(I1)}`, I)}.`, { work:2 }) ]) };
    }
    if(k === "weeks"){
      const w = pick([13, 26, 39, 8, 20, 30]), n = nums("spicy"), I = n.I1 * w / 52;
      return one(`${stem(ctx, N, n)} for <b>${w} weeks</b>. Take a year as 52 weeks. How much interest does ${N} ${earns(ctx)}, to the nearest cent?`,
        P$("", "", I, `${w} weeks is ${w}/52 of a year. ${eqm(`${$c(n.P)} ${X} ${dc(n.r)} ${X} ${w} ${DV} 52`, I)}.`, { ansLab:"Interest =", work:2 }));
    }
    const d = pick([30, 45, 60, 90, 100, 120, 146, 200, 219, 292]), n = nums("spicy"), I = n.I1 * d / 365;
    return one(`${stem(ctx, N, n)} for <b>${d} days</b>. Take a year as 365 days. How much interest does ${N} ${earns(ctx)}, to the nearest cent?`,
      P$("", "", I, `${d} days is ${d}/365 of a year. ${eqm(`${$c(n.P)} ${X} ${dc(n.r)} ${X} ${d} ${DV} 365`, I)}.`, { ansLab:"Interest =", work:2 }));
  }

  /* =====================================================================
     E  THE TOTAL — what an investment is worth, what a loan costs
     ===================================================================== */
  function qTotal(L, i, o, used){
    const N = person(used), ctx = ctxOf(i), inv = ctx === "inv";
    const askA = inv ? "What is the investment worth at the end?" : `How much does ${N} repay altogether?`;
    if(L === "sweet" || L === "mild"){
      const n = nums(L);
      return { full:true, pc:2, text:`${stem(ctx, N, n)} for <b>${n.T} years</b>.`, parts:withLabs([
        P$("", `Find the interest.`, n.I, `${oneYear(o, n)} each year; ${eq(`${n.T} ${X} ${$c(n.I1)}`, $c(n.I))}.`, { work:2 }),
        P$("", askA, n.A, eq(`${$c(n.P)} + ${$c(n.I)}`, $c(n.A))) ]) };
    }
    if(L === "medium"){
      if(i % 2 === 0){ const n = nums("medium");
        return one(`${stem(ctx, N, n)} for <b>${n.T} years</b>. ${askA}`, P$("", "", n.A, `${prn(n, n.T, n.I)}; ${eqm(`${$c(n.P)} + ${$c(n.I)}`, n.A)}.`, { ansLab:"Total =", work:2 })); }
      const m = pick([18, 30, 9, 15, 8, 20]), n = nums("medium"), I = n.I1 * m / 12, Ir = Math.round(I), A = n.P + Ir, nr = fc(I);
      return one(`${stem(ctx, N, n)} for <b>${m} months</b>. ${askA}${nr ? " Give your answer to the nearest cent." : ""}`,
        P$("", "", A, `${eqm(`${$c(n.P)} ${X} ${dc(n.r)} ${X} ${m} ${DV} 12`, I)}; ${eq(`${$c(n.P)} + ${$c(Ir)}`, $c(A))}.`, { ansLab:"Total =", work:2, ans:$c(A) + (nr ? ' <small class="nc">to the nearest cent</small>' : "") }));
    }
    /* spicy: a table of the value year by year; or how much more a longer loan costs */
    if(i % 2 === 0){
      const n = nums("mild", { rates:[4, 5, 6, 8, 3, 7] }), yrs = [0, 1, 2, 3, 4, 10];
      return { full:true, pc:2, text:`${invS(N, n)}. The table shows the value of the investment at the end of each year.`,
        fig:(op, key) => tableHTML([["Years"].concat(yrs.map(String)), ["Interest so far"].concat(yrs.map(y => y === 0 ? "$0" : B($c(y * n.I1)))), ["Value"].concat(yrs.map(y => y === 0 ? $c(n.P) : B($c(n.P + y * n.I1))))], op, key),
        parts:withLabs([ PT("", "Complete the table.", yrs.slice(1).map(y => `${y}: ${$c(n.P + y * n.I1)}`).join("; "), `Each year adds ${oneYear(o, n)}: ${eq(`${$c(n.P)} + 10 ${X} ${$c(n.I1)}`, $c(n.P + 10 * n.I1))} after 10 years.`, { lines:0 }),
          PT("", "By how much does the value grow each year? Why is it the same every year?", `${$c(n.I1)} every year.`, "Simple interest is always worked out on the original principal, which never changes.", { lines:2 }),
          PT("", "Write a rule for the value <i>A</i> after <i>n</i> years.", `A = ${n.P / 100} + ${n.I1 / 100}n`, `It starts at ${$c(n.P)} and adds ${$c(n.I1)} each year.`, { lines:1 }) ]) };
    }
    const n = nums("spicy", { T:[3, 4, 5] }), T2 = n.T + R(2, 3), I2 = n.I1 * T2;
    return { full:true, pc:3, text:`${loanS(N, n)}. ${N} can repay it after <b>${n.T} years</b> or after <b>${T2} years</b>.`, parts:withLabs([
      P$("", `Find the total to repay after ${n.T} years.`, n.A, `${prn(n, n.T, n.I)}; ${eqm(`${$c(n.P)} + ${$c(n.I)}`, n.A)}.`, { work:2 }),
      P$("", `Find the total to repay after ${T2} years.`, n.P + I2, `${prn(n, T2, I2)}; ${eqm(`${$c(n.P)} + ${$c(I2)}`, n.P + I2)}.`, { work:2 }),
      P$("", "How much more does the longer loan cost?", I2 - n.I, `${eq(`${$c(n.P + I2)} ${MINUS} ${$c(n.A)}`, $c(I2 - n.I))}: ${T2 - n.T} more years of interest, ${eq(`${T2 - n.T} ${X} ${$c(n.I1)}`, $c(I2 - n.I))}.`) ]) };
  }

  /* =====================================================================
     F  REPAYMENTS — the total shared over equal repayments
     ===================================================================== */
  const FREQ = { month:[12, "monthly", "months"], fortnight:[26, "fortnightly", "fortnights"], week:[52, "weekly", "weeks"] };
  function loanNums(L, f){
    const ppy = FREQ[f][0];
    let last = null;
    for(let t = 0; t < 800; t++){
      const P = 100 * (L === "sweet" ? pick([1200, 2400, 3000, 3600, 4800, 6000, 12000]) : L === "mild" ? 100 * R(12, 120) : L === "medium" ? 100 * R(15, 250) : 50 * R(40, 600));
      const r = L === "sweet" ? pick([5, 10]) : L === "mild" ? pick([5, 6, 7.5, 8, 9, 10, 12]) : R(45, 139) / 10;
      const T = L === "sweet" ? pick([1, 2]) : L === "mild" ? pick([1, 2, 3]) : R(2, 5);
      const I1 = P * r / 100, I = I1 * T, A = P + I, n = ppy * T, rep = A / n;
      if(fc(I1)) continue;
      last = { P, r, T, I1, I, A, n, rep };
      if((L === "sweet" || L === "mild") && rep % 100) continue;
      if(L === "medium" && fc(rep)) continue;
      return last;
    }
    return last;
  }
  function qRepay(L, i, o, used){
    const N = person(used);
    const f = L === "sweet" || L === "mild" ? "month" : L === "medium" ? (i % 2 ? "fortnight" : "month") : pick(["month", "fortnight", "week"]);
    const [ppy, word, unit] = FREQ[f], n = loanNums(L, f);
    const text = `${loanS(N, n)} for <b>${plural(n.T, "year")}</b>. The loan and its interest are repaid in equal <b>${word}</b> repayments.`;
    const pI = P$("", "Find the interest on the loan.", n.I, L === "sweet" || L === "mild" ? `${oneYear(o, n)} each year; ${eq(`${n.T} ${X} ${$c(n.I1)}`, $c(n.I))}.` : prn(n, n.T, n.I));
    const pA = P$("", "Find the total to repay.", n.A, eq(`${$c(n.P)} + ${$c(n.I)}`, $c(n.A)));
    const pN = PN("", `How many ${word} repayments are there?`, n.n, "repayments", eq(`${n.T} ${X} ${ppy}`, String(n.n)));
    const pR = P$("", `Find each ${word} repayment${fc(n.rep) ? ", to the nearest cent" : ""}.`, n.rep, eqm(`${$c(n.A)} ${DV} ${n.n}`, n.rep));
    if(L !== "spicy" || i % 2 === 0) return { full:true, pc:2, text, parts:withLabs([pI, pA, pN, pR]) };
    /* spicy, every other question: can the repayments be afforded? */
    const can = Math.ceil(n.rep / 100 / 5) * 5 * 100 - (R(0, 1) ? 0 : 1500), yes = can >= n.rep;
    return { full:true, pc:2, text:`${loanS(N, n)} for <b>${plural(n.T, "year")}</b>, repaid in equal <b>${word}</b> repayments. ${N} can afford <b>${$c(can)}</b> each ${f}.`, parts:withLabs([
      P$("", "Find the total to repay.", n.A, `${prn(n, n.T, n.I)}; ${eqm(`${$c(n.P)} + ${$c(n.I)}`, n.A)}.`, { work:2 }),
      P$("", `Find each ${word} repayment, to the nearest cent.`, n.rep, eqm(`${$c(n.A)} ${DV} ${n.n}`, n.rep)),
      PT("", `Can ${N} afford the loan? If not, what could ${N} change?`, yes ? `Yes: ${$c(can)} covers each repayment.` : `No: each repayment is more than ${$c(can)}.`,
        yes ? `${$c(can)} is at least the repayment.` : "A longer loan gives smaller repayments (but more interest in total); so does borrowing less.", { lines:2 }) ]) };
  }

  /* =====================================================================
     G  A TABLE OF LOANS AND INVESTMENTS — the textbook table, to complete
     ===================================================================== */
  function qTable(L, i, o, used){
    const head = ["", "Principal", "Rate p.a.", "Time", "Interest", "Total"];
    const rows = [], ans = [], why = [];
    const tS = T => plural(T, "year");
    const push = (lab, n, hide, Ts, Ns) => {
      const c = { P:$c(n.P), r:pct(n.r), T:Ts || tS(n.T), I:$c(n.I), A:$c(n.A) };
      rows.push([lab].concat(["P", "r", "T", "I", "A"].map(k => hide.includes(k) ? B(c[k]) : c[k])));
      ans.push(`${lab}: ` + hide.map(k => c[k]).join(", "));
      return c;
    };
    const labsT = ["A", "B", "C", "D"];
    if(L === "sweet" || L === "mild"){
      for(let k = 0; k < 4; k++){ const n = nums(L), c = push(labsT[k], n, L === "sweet" && k < 2 ? ["I"] : ["I", "A"]);
        why.push(`${labsT[k]}: ${eq(`${dc(n.r)} ${X} ${c.P} ${X} ${n.T}`, c.I)}${L === "sweet" && k < 2 ? "" : `, ${eq(`${c.P} + ${c.I}`, c.A)}`}`); }
      return { full:true, pc:1, text:`Each row is a simple interest ${L === "sweet" ? "investment" : "loan or investment"}. Complete the table.`,
        fig:(op, key) => tableHTML([head].concat(rows), op, key, "si"),
        parts:withLabs([ PT("", "", "", why.join("; ") + ".", { lines:0, ansLab:null }) ]) };
    }
    if(L === "medium"){
      for(let k = 0; k < 4; k++){
        const n = nums("medium");
        if(k === 1 || k === 3){ const m = pick([6, 18, 30, 9, 15, 3]); n.I = n.I1 * m / 12; if(fc(n.I)){ k--; continue; } n.A = n.P + n.I; n.T = m / 12;
          const c = push(labsT[k], n, ["I", "A"], `${m} months`); why.push(`${labsT[k]}: ${eq(`${dc(n.r)} ${X} ${c.P} ${X} ${m} ${DV} 12`, c.I)}, ${eq(`${c.P} + ${c.I}`, c.A)}`); }
        else { const c = push(labsT[k], n, ["I", "A"]); why.push(`${labsT[k]}: ${eq(`${dc(n.r)} ${X} ${c.P} ${X} ${n.T}`, c.I)}, ${eq(`${c.P} + ${c.I}`, c.A)}`); }
      }
      return { full:true, pc:1, text:"Complete the table for these simple interest loans and investments.",
        fig:(op, key) => tableHTML([head].concat(rows), op, key, "si"),
        parts:withLabs([ PT("", "", "", why.join("; ") + ".", { lines:0, ansLab:null }) ]) };
    }
    /* spicy: a different quantity is missing in each row */
    const order = shuffle(["r", "T", "P", "I"]);
    order.forEach((hid, k) => {
      const n = nums("mild", { rates:[2.5, 3, 4, 4.5, 5, 6, 7.5, 8, 9, 12], T:[2, 3, 4, 5, 6, 8] });
      const hide = hid === "I" ? ["I", "A"] : hid === "P" ? ["P", "A"] : [hid, "A"], c = push(labsT[k], n, hide);
      const y1 = `${eq(`${c.I} ${DV} ${n.T}`, $c(n.I1))} a year`;
      why.push(`${labsT[k]}: ` + (hid === "I" ? `${eq(`${dc(n.r)} ${X} ${c.P} ${X} ${n.T}`, c.I)}`
        : hid === "r" ? `${y1}; ${eq(`${$c(n.I1)} ${DV} ${c.P} ${X} 100`, String(n.r))}%`
        : hid === "T" ? `${eq(`${dc(n.r)} ${X} ${c.P}`, $c(n.I1))} a year; ${eq(`${c.I} ${DV} ${$c(n.I1)}`, String(n.T))} years`
        : `${y1}; ${eq(`${$c(n.I1)} ${DV} ${dc(n.r)}`, c.P)}`) + `; total ${c.A}`);
    });
    return { full:true, pc:1, text:"A different amount is missing from each row. Complete the table, working backwards where you need to.",
      fig:(op, key) => tableHTML([head].concat(rows), op, key, "si"),
      parts:withLabs([ PT("", "", "", why.join("; ") + ".", { lines:0, ansLab:null }) ]) };
  }

  /* =====================================================================
     H  SIMPLE INTEREST AS A LINEAR GRAPH — interest against time is a straight line
     Every value asked for sits on a grid line, or is stated.
     ===================================================================== */
  const GW = 98, GH = 78;     /* graph box in mm (beside the parts) */
  function qGraph(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const [P, r] = pick([[1000, 5], [2000, 5], [2500, 4], [5000, 4], [4000, 5], [2000, 10], [5000, 5], [4000, 10], [1000, 10], [10000, 5]]), y1 = P * r / 100;
      const h1 = pick([3, 4, 6, 7, 9]), h2 = pick([2, 5, 8].filter(v => v !== h1));
      const g = { xMax:10, xUnit:1, yMax:10 * y1, yUnit:y1, yEvery:2, xName:"Years", yName:"Interest ($)", fy:fy$, wmm:GW, hmm:GH, lines:[{ pts:[[0, 0], [10, 10 * y1]] }] };
      return { full:true, side:true, text:`${N} invests <b>${fy$(P)}</b> at simple interest. The graph shows the interest earned over 10 years.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ P$("", `How much interest is earned in ${h1} years?`, 100 * y1 * h1, `Read up from ${h1} years: ${eq(`${h1} ${X} ${fy$(y1)}`, fy$(y1 * h1))}.`),
          PN("", `After how many years has ${N} earned <b>${fy$(y1 * h2)}</b>?`, h2, "years", `Read across from ${fy$(y1 * h2)}: ${eq(`${fy$(y1 * h2)} ${DV} ${fy$(y1)}`, String(h2))}.`),
          P$("", "How much interest is earned each year?", 100 * y1, `${eq(`${fy$(10 * y1)} ${DV} 10`, fy$(y1))} a year (the gradient of the line).`),
          PR("", "What is the interest rate?", r, `${fy$(y1)} out of ${fy$(P)}: ${eq(`${y1} ${DV} ${P} ${X} 100`, String(r))}, so ${r}% p.a.`) ]) };
    }
    if(L === "mild"){
      const [P, r] = pick([[1000, 5], [2000, 2.5], [1250, 4], [2500, 4], [4000, 2.5], [2000, 7.5], [3000, 5], [2500, 6], [4000, 5], [2500, 8], [8000, 2.5], [2500, 10]]), y1 = P * r / 100, xs = [0, 2, 4, 6, 8, 10];
      const yU = y1, yMax = 10 * y1;          /* one square up is one year's interest, so every point sits on a grid line */
      const g = { xMax:10, xUnit:1, yMax, yUnit:yU, yEvery:2, xName:"Years, n", yName:"Interest, I ($)", fy:fy$, wmm:GW, hmm:GH,
        lines:[{ pts:[[0, 0], [10, 10 * y1]], keyOnly:true }], dots:xs.map(x => Object.assign([x, x * y1], { keyOnly:true })) };
      return { full:true, side:true, text:`${N} invests <b>${fy$(P)}</b> at <b>${pct(r)} p.a.</b> simple interest, so each year earns ${fy$(y1)}. The interest after <i>n</i> years is <i>I</i> = ${y1}<i>n</i>.`,
        fig:(op, key) => graphSVG(g, op, key),
        tbl:(op, key) => tableHTML([["<i>n</i> (years)"].concat(xs.map(String)), ["<i>I</i> ($)"].concat(xs.map(x => x === 0 ? "0" : B(String(x * y1))))], op, key),
        parts:withLabs([ PT("", "Complete the table of values.", xs.map(x => `${x} → ${fy$(x * y1)}`).join(", "), xs.slice(1).map(x => eq(`${x} ${X} ${y1}`, String(x * y1))).join("; ") + ".", { lines:0 }),
          PT("", "Plot the points and join them with a straight line.", "A straight line through the origin.", `It passes through (10, ${10 * y1}).`, { lines:0 }),
          P$("", "What is the gradient of the line? What does it mean?", 100 * y1, `${eq(`${10 * y1} ${DV} 10`, String(y1))}: the interest grows by ${fy$(y1)} every year.`, { ans:`${fy$(y1)} per year: one year's interest`, lines:1 }),
          P$("", `Use the line to find the interest after 7 years.`, 100 * y1 * 7, `${eq(`7 ${X} ${fy$(y1)}`, fy$(7 * y1))}.`) ]) };
    }
    if(L === "medium" && i % 2 === 0){
      /* the same principal at two rates: two lines through the origin */
      const P = pick([2000, 4000, 5000, 10000]), [ra, rb] = pick([[6, 4], [5, 3], [8, 5], [6, 3], [7.5, 5]]), ya = P * ra / 100, yb = P * rb / 100, h = pick([4, 6, 8]);
      const unit = [100, 200, 250, 500, 1000].find(u => 10 * ya / u <= 16 && (10 * ya) % u === 0 && (10 * yb) % u === 0) || 100;
      const yMax = Math.ceil(10 * ya / unit) * unit;
      const g = { xMax:10, xUnit:1, yMax, yUnit:unit, yEvery:2, xName:"Years", yName:"Interest ($)", fy:fy$, wmm:GW, hmm:GH + 6,
        lines:[{ pts:[[0, 0], [10, 10 * ya]], col:"#b45309", name:"A", nameAt:[9.3, 10 * ya * .93 + unit * .9] }, { pts:[[0, 0], [10, 10 * yb]], col:COL.pay, name:"B", nameAt:[9.8, 10 * yb - unit * .9] }] };
      return { full:true, side:true, text:`${N} can invest <b>${fy$(P)}</b> at <b>${pct(ra)} p.a.</b> or at <b>${pct(rb)} p.a.</b> simple interest. Each line shows the interest earned at one of the rates.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ PT("", `Which line shows ${pct(ra)} p.a.? Explain.`, "Line A.", `It is steeper: each year earns ${eq(`${dc(ra)} ${X} ${fy$(P)}`, fy$(ya))}, more than ${fy$(yb)}.`, { lines:1 }),
          P$("", `How much interest does each rate earn in 10 years?`, 100 * 10 * ya, `A: ${eq(`10 ${X} ${fy$(ya)}`, fy$(10 * ya))}; B: ${eq(`10 ${X} ${fy$(yb)}`, fy$(10 * yb))}.`, { ans:`A: ${fy$(10 * ya)}; B: ${fy$(10 * yb)}`, lines:1, ansLab:null, work:0 }),
          P$("", `After ${h} years, how much more interest has the higher rate earned?`, 100 * (ya - yb) * h, eq(`${h} ${X} (${fy$(ya)} ${MINUS} ${fy$(yb)})`, fy$((ya - yb) * h))),
          PT("", "Find the gradient of each line.", `A: ${fy$(ya)} per year; B: ${fy$(yb)} per year`, `${eq(`${10 * ya} ${DV} 10`, String(ya))}; ${eq(`${10 * yb} ${DV} 10`, String(yb))}.`, { lines:1, ansLab:"" }) ]) };
    }
    /* the TOTAL value: it starts at the principal and climbs with the same gradient */
    const TV = [[1000, 10], [2000, 5], [4000, 5], [3000, 10], [6000, 5], [8000, 5], [2000, 10]];
    if(L === "medium"){
      const [P, r] = pick(TV), y1 = P * r / 100, yU = 2 * y1, h = pick([2, 4, 6, 8]);
      const g = { xMax:10, xUnit:1, yMax:Math.ceil((P + 10 * y1) / yU) * yU, yUnit:yU, yEvery:P / yU >= 10 ? 5 : 1, xName:"Years", yName:"Value ($)", fy:fy$, wmm:GW, hmm:GH + 4, lines:[{ pts:[[0, P], [10, P + 10 * y1]], col:"#a21caf" }] };
      return { full:true, side:true, text:`The graph shows the <b>total value</b> of ${N}'s simple interest investment over 10 years.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ P$("", `How much did ${N} invest? (Where does the line start?)`, 100 * P, `At 0 years the value is ${fy$(P)}: the principal.`),
          P$("", `What is the investment worth after ${h} years?`, 100 * (P + h * y1), `Read up from ${h} years: ${eq(`${fy$(P)} + ${h} ${X} ${fy$(y1)}`, fy$(P + h * y1))}.`),
          P$("", "How much interest is earned each year?", 100 * y1, `${eq(`(${fy$(P + 10 * y1)} ${MINUS} ${fy$(P)}) ${DV} 10`, fy$(y1))} a year (the gradient).`),
          PR("", "What is the interest rate?", r, `${eq(`${y1} ${DV} ${P} ${X} 100`, String(r))}, so ${r}% p.a.`) ]) };
    }
    if(i % 2 === 0){
      /* spicy: from the rule to the graph, and what changes it */
      const [P, r] = pick([[2000, 8], [1000, 8], [4000, 4], [2000, 6], [4000, 6], [5000, 4], [2000, 4]]), y1 = P * r / 100, xs = [0, 5, 10];
      const unit = [200, 400, 500, 800, 1000].find(u => P % u === 0 && (5 * y1) % u === 0 && (P + 10 * y1) / u <= 16) || 400;
      const g = { xMax:10, xUnit:1, yMax:Math.ceil((P + 10 * y1) / unit + 1) * unit, yUnit:unit, yEvery:2, xName:"Years, n", yName:"Value, A ($)", fy:fy$, wmm:GW, hmm:GH + 4,
        lines:[{ pts:[[0, P], [10, P + 10 * y1]], keyOnly:true }], dots:xs.map(x => Object.assign([x, P + x * y1], { keyOnly:true })) };
      return { full:true, side:true, text:`${N} invests <b>${fy$(P)}</b> at <b>${pct(r)} p.a.</b> simple interest. Its value after <i>n</i> years is <i>A</i> = ${P} + ${y1}<i>n</i>.`,
        fig:(op, key) => graphSVG(g, op, key),
        tbl:(op, key) => tableHTML([["<i>n</i> (years)"].concat(xs.map(String)), ["<i>A</i> ($)"].concat(xs.map(x => B(String(P + x * y1))))], op, key),
        parts:withLabs([ PT("", "Complete the table, then draw the graph.", xs.map(x => `${x} → ${fy$(P + x * y1)}`).join(", "), xs.map(x => eq(`${P} + ${y1} ${X} ${x}`, String(P + x * y1))).join("; ") + ".", { lines:0 }),
          PT("", `Where does ${y1} come from, and what does it do to the line?`, `It is one year's interest: the gradient.`, `${eq(`${dc(r)} ${X} ${fy$(P)}`, fy$(y1))} each year.`, { lines:1 }),
          PN("", `After how many years is the investment worth <b>${fy$(P + 15 * y1)}</b>?`, 15, "years", `${eq(`(${fy$(P + 15 * y1)} ${MINUS} ${fy$(P)}) ${DV} ${fy$(y1)}`, "15")}.`),
          PT("", "How would the line change if the rate were doubled? What would stay the same?", "Twice as steep; it would still start at the principal.", `The gradient becomes ${eq(`2 ${X} ${fy$(y1)}`, fy$(2 * y1))} a year; the starting value stays ${fy$(P)}.`, { lines:2 }) ]) };
    }
    /* spicy: a loan's total against time; read everything from the graph */
    const [P, r] = pick(TV), y1 = P * r / 100, yU = 2 * y1, tgt = pick([12, 15, 20]);
    const g = { xMax:10, xUnit:1, yMax:Math.ceil((P + 10 * y1) / yU) * yU, yUnit:yU, yEvery:P / yU >= 10 ? 5 : 1, xName:"Years", yName:"Total to repay ($)", fy:fy$, wmm:GW, hmm:GH + 4, lines:[{ pts:[[0, P], [10, P + 10 * y1]], col:"#a21caf" }] };
    return { full:true, side:true, text:`${N} takes out a simple interest loan. The graph shows the <b>total to repay</b> if the loan runs for up to 10 years.`,
      fig:(op, key) => graphSVG(g, op, key),
      parts:withLabs([ P$("", "How much was borrowed?", 100 * P, `The line starts at ${fy$(P)}.`),
        PR("", "Find the yearly interest, then the interest rate.", r, `${eq(`(${fy$(P + 10 * y1)} ${MINUS} ${fy$(P)}) ${DV} 10`, fy$(y1))} a year; ${eq(`${y1} ${DV} ${P} ${X} 100`, String(r))}, so ${r}% p.a.`, { work:2 }),
        PT("", "Write a rule for the total <i>A</i> after <i>n</i> years.", `A = ${P} + ${y1}n`, `Start at ${fy$(P)}, add ${fy$(y1)} each year.`, { lines:1 }),
        P$("", `What would be repaid if the loan ran for ${tgt} years?`, 100 * (P + tgt * y1), eq(`${fy$(P)} + ${tgt} ${X} ${fy$(y1)}`, fy$(P + tgt * y1))) ]) };
  }

  /* =====================================================================
     I  WORKING BACKWARDS — the rate, the time, the principal
     ===================================================================== */
  function qBack(L, i, o, used){
    const N = person(used), ctx = ctxOf(i), inv = ctx === "inv", vb = inv ? "invests" : "borrows", en = inv ? "earns" : "pays";
    const kinds = { sweet:["time", "rate"], mild:["rate", "time", "principal", "time"], medium:["rate", "principal", "time", "rateTotal"], spicy:["double", "rateRepay", "months", "prinTotal", "timeTotal"] }[L];
    const k = kinds[i % kinds.length];
    const lv = L === "sweet" ? "sweet" : L === "mild" ? "mild" : "medium";
    const n = k === "double" ? null : nums(lv === "medium" ? "mild" : lv, lv === "medium" ? { rates:[2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 3, 4, 6, 7, 8, 9, 11, 12], T:[2, 3, 4, 5, 6, 7, 8, 9] } : null);
    if(k === "time") return one(`${N} ${vb} <b>${$c(n.P)}</b> at <b>${pct(n.r)} p.a.</b> simple interest and ${en} <b>${$c(n.I)}</b> interest. For how many years?`,
      PN("", "", n.T, "years", `One year: ${oneYear(o, n)}. ${eq(`${$c(n.I)} ${DV} ${$c(n.I1)}`, String(n.T))} years.`, { ansLab:"Time =", work:2 }));
    if(k === "rate") return one(`${N} ${vb} <b>${$c(n.P)}</b> for <b>${n.T} years</b> and ${en} <b>${$c(n.I)}</b> simple interest. What is the interest rate per annum?`,
      PR("", "", n.r, `One year: ${eq(`${$c(n.I)} ${DV} ${n.T}`, $c(n.I1))}. As a percentage: ${eq(`${$c(n.I1)} ${DV} ${$c(n.P)} ${X} 100`, String(n.r))}, so ${pct(n.r)} p.a.`, { ansLab:"Rate =", work:2 }));
    if(k === "principal") return one(`${N} ${en} <b>${$c(n.I)}</b> simple interest in <b>${n.T} years</b> at <b>${pct(n.r)} p.a.</b> How much did ${N} ${inv ? "invest" : "borrow"}?`,
      P$("", "", n.P, `One year: ${eq(`${$c(n.I)} ${DV} ${n.T}`, $c(n.I1))}. That is ${pct(n.r)} of the principal: ${eq(`${$c(n.I1)} ${DV} ${dc(n.r)}`, $c(n.P))}.`, { ansLab:"Principal =", work:2 }));
    if(k === "rateTotal") return one(inv ? `${N} invests <b>${$c(n.P)}</b>. After <b>${n.T} years</b> of simple interest it is worth <b>${$c(n.A)}</b>. What is the interest rate per annum?`
        : `${N} borrows <b>${$c(n.P)}</b> and repays <b>${$c(n.A)}</b> altogether after <b>${n.T} years</b> of simple interest. What is the interest rate per annum?`,
      PR("", "", n.r, `Interest: ${eq(`${$c(n.A)} ${MINUS} ${$c(n.P)}`, $c(n.I))}. One year: ${eq(`${$c(n.I)} ${DV} ${n.T}`, $c(n.I1))}. ${eq(`${$c(n.I1)} ${DV} ${$c(n.P)} ${X} 100`, String(n.r))}, so ${pct(n.r)} p.a.`, { ansLab:"Rate =", work:3 }));
    if(k === "timeTotal") return one(inv ? `${N} invests <b>${$c(n.P)}</b> at <b>${pct(n.r)} p.a.</b> simple interest. How many years until it is worth <b>${$c(n.A)}</b>?`
        : `${N} borrows <b>${$c(n.P)}</b> at <b>${pct(n.r)} p.a.</b> simple interest and repays <b>${$c(n.A)}</b> altogether. How many years was the loan?`,
      PN("", "", n.T, "years", `Interest: ${eq(`${$c(n.A)} ${MINUS} ${$c(n.P)}`, $c(n.I))}. One year: ${eq(`${dc(n.r)} ${X} ${$c(n.P)}`, $c(n.I1))}. ${eq(`${$c(n.I)} ${DV} ${$c(n.I1)}`, String(n.T))} years.`, { ansLab:"Time =", work:3 }));
    if(k === "prinTotal"){
      /* the total is (1 + RN) lots of the principal */
      const P = 100 * pick(PF), [r, T] = pick([[5, 4], [4, 5], [5, 2], [10, 2], [8, 5], [6, 5], [5, 6], [10, 3], [4, 10], [12.5, 2], [7.5, 4]]), A = P * (1 + r * T / 100);
      if(fc(A)) return qBack(L, i, o, used);
      return one(`After <b>${T} years</b> at <b>${pct(r)} p.a.</b> simple interest, ${N}'s investment is worth <b>${$c(A)}</b>. How much did ${N} invest?`,
        P$("", "", P, `The interest is ${eq(`${T} ${X} ${pct(r)}`, pct(r * T))} of the principal, so the total is ${pct(100 + r * T)} of it: ${eq(`${$c(A)} ${DV} ${dc(100 + r * T)}`, $c(P))}.`, { ansLab:"Principal =", work:3 }));
    }
    if(k === "double"){
      const r = pick([4, 5, 8, 10, 12.5, 2.5, 20, 6.25]), P = 100 * pick([1000, 2000, 4000, 5000, 8000, 10000]), T = 100 / r;
      return one(`${N} invests <b>${$c(P)}</b> at <b>${pct(r)} p.a.</b> simple interest. How many years will it take for the investment to <b>double</b> in value?`,
        PN("", "", T, "years", `To double, the interest must equal the principal: 100% of it. ${eq(`100 ${DV} ${r}`, fh(T))} years. Check: ${eq(`${dc(r)} ${X} ${$c(P)} ${X} ${fh(T)}`, $c(P))}.`, { ansLab:"Time =", work:2 }));
    }
    if(k === "rateRepay"){
      for(let t = 0; t < 400; t++){
        const P = 100 * 100 * R(20, 200), r = pick([5, 6, 7.5, 8, 9, 10, 12, 4.5, 6.5, 8.5]), T = pick([2, 3, 4, 1.5, 2.5]), m = 12 * T, A = P * (1 + r * T / 100), rep = A / m;
        if(fc(rep)) continue;
        return one(`${N} borrows <b>${$c(P)}</b> and repays it, with simple interest, in <b>${m} monthly repayments</b> of <b>${$c(rep)}</b>. What interest rate per annum is being charged?`,
          PR("", "", r, `Total repaid: ${eq(`${m} ${X} ${$c(rep)}`, $c(A))}. Interest: ${eq(`${$c(A)} ${MINUS} ${$c(P)}`, $c(A - P))} over ${fh(T)} years, so ${eq(`${$c(A - P)} ${DV} ${fh(T)}`, $c(P * r / 100))} a year. ${eq(`${$c(P * r / 100)} ${DV} ${$c(P)} ${X} 100`, String(r))}, so ${pct(r)} p.a.`, { ansLab:"Rate =", work:4 }));
      }
    }
    /* months: the answer is a number of months */
    const P = 100 * 1200 * R(1, 12), r = pick([4, 5, 6, 7, 8, 9, 10, 4.5, 7.5]), m = pick([5, 7, 8, 10, 14, 16, 20, 22, 26]), I1 = P * r / 100, I = I1 * m / 12;
    return one(`${N} ${vb} <b>${$c(P)}</b> at <b>${pct(r)} p.a.</b> simple interest and ${en} <b>${$c(I)}</b> interest. For how many <b>months</b>?`,
      PN("", "", m, "months", `One year: ${eq(`${dc(r)} ${X} ${$c(P)}`, $c(I1))}, so one month: ${eq(`${$c(I1)} ${DV} 12`, $c(I1 / 12))}. ${eq(`${$c(I)} ${DV} ${$c(I1 / 12)}`, String(m))} months.`, { ansLab:"Time =", work:3 }));
  }

  /* =====================================================================
     J  SPOT THE MISTAKE — the slips the teaching tool is built to prevent
     ===================================================================== */
  const MKINDS = [["oneYear", 0], ["pct6", 0], ["total", 1], ["months", 1], ["perMonth", 2], ["rateWhole", 2], ["compound", 3], ["days12", 3]];
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  function qMistake(L, i, o, used){
    const N = person(used), lv = LVI[L];
    const pool = MKINDS.filter(m => m[1] <= lv).map(m => m[0]), fresh = MKINDS.filter(m => m[1] === lv).map(m => m[0]);
    if(!used.mk || !used.mk.length) used.mk = shuffle(pool);
    let k = i % 2 === 0 && fresh.length ? pick(fresh) : used.mk.pop();
    if(used.has("mk:" + k)){ const alt = pool.find(x => !used.has("mk:" + x)); if(alt) k = alt; }
    used.add("mk:" + k);
    const n = nums(L === "sweet" ? "sweet" : "mild", { T:[2, 3, 4, 5, 6] });
    let intro, work, fix, right;
    if(k === "oneYear"){
      intro = `${N} invests ${$c(n.P)} at ${pct(n.r)} p.a. simple interest for ${n.T} years, and worked out the interest:`;
      work = `${pct(n.r)} of ${$c(n.P)} = ${$c(n.I1)}<br>Interest = ${$c(n.I1)}`;
      fix = `That is one year's interest. The investment runs for ${n.T} years.`;
      right = P$("", "Find the correct interest.", n.I, eq(`${n.T} ${X} ${$c(n.I1)}`, $c(n.I)));
    } else if(k === "pct6"){
      intro = `${N} borrows ${$c(n.P)} at ${pct(n.r)} p.a. simple interest for ${n.T} years, and used the formula:`;
      work = `<i>I</i> = <i>PRN</i> = ${$c(n.P)} ${X} ${n.r} ${X} ${n.T} = ${$c(n.P * n.r * n.T)}`;
      fix = `${pct(n.r)} means ${n.r} out of 100: R is ${dc(n.r)}, not ${n.r}. (The interest came out bigger than the loan.)`;
      right = P$("", "Find the correct interest.", n.I, prn(n, n.T, n.I));
    } else if(k === "total"){
      intro = `${N} borrows ${$c(n.P)} at ${pct(n.r)} p.a. simple interest for ${n.T} years. Asked for the total to repay, ${N} wrote:`;
      work = `${dc(n.r)} ${X} ${$c(n.P)} ${X} ${n.T} = ${$c(n.I)}<br>Total to repay = ${$c(n.I)}`;
      fix = `${$c(n.I)} is only the interest. The amount borrowed has to be repaid as well.`;
      right = P$("", "Find the correct total.", n.A, eq(`${$c(n.P)} + ${$c(n.I)}`, $c(n.A)));
    } else if(k === "months"){
      const m = pick([18, 6, 30, 9]), I = n.I1 * m / 12;
      intro = `${N} invests ${$c(n.P)} at ${pct(n.r)} p.a. simple interest for ${m} months, and worked out the interest:`;
      work = `${pct(n.r)} of ${$c(n.P)} = ${$c(n.I1)} a year<br>${$c(n.I1)} ${X} ${m} = ${$c(n.I1 * m)}`;
      fix = `The rate is for a year, so the time must be in years: ${m} months is ${yrsW(m)}, not ${m}.`;
      right = P$("", "Find the correct interest.", I, eqm(`${$c(n.I1)} ${X} ${m} ${DV} 12`, I));
    } else if(k === "perMonth"){
      const r = pick([.5, 1, 1.5, 2]), P = 100 * pick(PF.filter(p => p % 200 === 0)), T = R(2, 4), I1 = P * r / 100;
      intro = `${N} borrows ${$c(P)} at ${pct(r)} per month simple interest for ${T} years, and worked out the interest:`;
      work = `${pct(r)} of ${$c(P)} = ${$c(I1)}<br>${$c(I1)} ${X} ${T} = ${$c(I1 * T)}`;
      fix = `The rate is for a month, so the time must be in months: ${T} years is ${12 * T} months.`;
      right = P$("", "Find the correct interest.", I1 * 12 * T, `${eq(`${T} ${X} 12`, String(12 * T))} months; ${eq(`${12 * T} ${X} ${$c(I1)}`, $c(I1 * 12 * T))}.`);
    } else if(k === "rateWhole"){
      intro = `${N} invests ${$c(n.P)} for ${n.T} years and earns ${$c(n.I)} simple interest. To find the rate per annum, ${N} wrote:`;
      work = `${$c(n.I)} ${DV} ${$c(n.P)} ${X} 100 = ${pct(n.r * n.T)} p.a.`;
      fix = `${pct(n.r * n.T)} is the interest for all ${n.T} years as a percentage of the principal. Share it over the ${n.T} years.`;
      right = PR("", "Find the correct rate.", n.r, eq(`${pct(n.r * n.T)} ${DV} ${n.T}`, pct(n.r)));
    } else if(k === "compound"){
      const m = nums("sweet", { rates:[5, 10, 4], T:[2] }), i2 = (m.P + m.I1) * m.r / 100;
      intro = `${N} invests ${$c(m.P)} at ${pct(m.r)} p.a. simple interest for 2 years, and worked out the interest:`;
      work = `Year 1: ${pct(m.r)} of ${$c(m.P)} = ${$c(m.I1)}<br>Year 2: ${pct(m.r)} of ${$c(m.P + m.I1)} = ${$c(i2)}<br>Interest = ${$c(m.I1 + i2)}`;
      fix = `Simple interest is worked out on the original ${$c(m.P)} every year. (Interest on the growing balance is compound interest.)`;
      right = P$("", "Find the correct simple interest.", 2 * m.I1, eq(`2 ${X} ${$c(m.I1)}`, $c(2 * m.I1)));
    } else {
      const d = pick([73, 146, 219, 292]), I = n.I1 * d / 365;
      intro = `${N} borrows ${$c(n.P)} at ${pct(n.r)} p.a. simple interest for ${d} days, and worked out the interest:`;
      work = `${$c(n.P)} ${X} ${dc(n.r)} ${X} ${d} ${DV} 12 = ${$c(n.I1 * d / 12)}`;
      fix = `Dividing by 12 turns MONTHS into years. Days are divided by 365: ${d} days is ${d}/365 of a year.`;
      right = P$("", "Find the correct interest.", I, eqm(`${$c(n.P)} ${X} ${dc(n.r)} ${X} ${d} ${DV} 365`, I));
    }
    return { full:true, pc:2, said:{ intro, work }, mk:k,
      parts:withLabs([ PT("", "What went wrong?", fix, "", { lines:2 }), right ]) };
  }

  /* =====================================================================
     K  COMPARE OFFERS — which is the better deal?
     ===================================================================== */
  function qCompare(L, i, o, used){
    const N = person(used);
    const offers = (a, b) => (op, key) => tableHTML([["", "Offer A", "Offer B"], ["Rate", a[0], b[0]], ["Time", a[1], b[1]], ["Interest", B(a[2]), B(b[2])]], op, key, "jobs");
    if(L === "sweet" || L === "mild"){
      const P = 100 * pick(PF.filter(p => p % 200 === 0)), ra = pick(L === "sweet" ? [4, 5, 6] : [4.5, 5.5, 6.5]), Ta = R(3, 5), rb = ra + pick([1, 2]), Tb = Ta - 1;
      const Ia = P * ra / 100 * Ta, Ib = P * rb / 100 * Tb;
      if(Ia === Ib) return qCompare(L, i, o, used);
      const more = Ia > Ib ? "Offer A" : "Offer B";
      return { full:true, pc:3, text:`${N} has <b>${$c(P)}</b> to invest and is comparing two simple interest offers.`,
        fig:offers([`${pct(ra)} p.a.`, `${Ta} years`, $c(Ia)], [`${pct(rb)} p.a.`, `${Tb} years`, $c(Ib)]),
        parts:withLabs([ P$("", "Find the interest for Offer A.", Ia, eq(`${dc(ra)} ${X} ${$c(P)} ${X} ${Ta}`, $c(Ia))),
          P$("", "Find the interest for Offer B.", Ib, eq(`${dc(rb)} ${X} ${$c(P)} ${X} ${Tb}`, $c(Ib))),
          P$("", "Which offer earns more interest, and by how much?", Math.abs(Ia - Ib), `${more}: ${eq(`${$c(Math.max(Ia, Ib))} ${MINUS} ${$c(Math.min(Ia, Ib))}`, $c(Math.abs(Ia - Ib)))}.`, { ans:`${more}, by ${$c(Math.abs(Ia - Ib))}` }) ]) };
    }
    if(L === "medium"){
      /* a yearly rate against a monthly rate */
      const P = 100 * 100 * R(20, 150), T = R(2, 4), r = pick([.35, .4, .45, .5, .55, .6, .65]), ra = +(12 * r + pick([-.9, -.6, -.3, .3, .6, .9])).toFixed(2);
      const Ia = P * ra / 100 * T, Ib = P * r / 100 * 12 * T, more = Ia > Ib ? "Offer A" : "Offer B";
      return { full:true, pc:3, text:`${N} has <b>${$c(P)}</b> to invest for <b>${T} years</b> and is comparing two simple interest offers.`,
        fig:offers([`${pct(ra)} p.a.`, `${T} years`, $c(Ia)], [`${pct(r)} per month`, `${T} years`, $c(Ib)]),
        parts:withLabs([ P$("", "Find the interest for Offer A.", Ia, eqm(`${dc(ra)} ${X} ${$c(P)} ${X} ${T}`, Ia)),
          P$("", "Find the interest for Offer B. (How many months?)", Ib, `${eq(`${T} ${X} 12`, String(12 * T))} months; ${eqm(`${dc(r)} ${X} ${$c(P)} ${X} ${12 * T}`, Ib)}.`, { work:2 }),
          PT("", "Which offer is better? Compare the two rates as yearly rates.", `${more}: ${pct(r)} per month is ${pct(+(12 * r).toFixed(2))} p.a.`, `${eq(`12 ${X} ${pct(r)}`, pct(+(12 * r).toFixed(2)))}, which is ${12 * r > ra ? "more" : "less"} than ${pct(ra)}.`, { lines:2 }) ]) };
    }
    /* spicy: two loans with different terms; the cheaper repayment is not the cheaper loan */
    const P = 100 * 1000 * R(8, 30), ra = pick([6, 7, 8, 9]), Ta = pick([2, 3]), rb = ra - pick([.5, 1, 1.5]), Tb = Ta + 2;
    const Aa = P * (1 + ra * Ta / 100), Ab = P * (1 + rb * Tb / 100), ma = Aa / (12 * Ta), mb = Ab / (12 * Tb);
    return { full:true, pc:2, text:`${N} needs to borrow <b>${$c(P)}</b>. <b>Loan A</b>: ${pct(ra)} p.a. simple interest over ${Ta} years. <b>Loan B</b>: ${pct(rb)} p.a. simple interest over ${Tb} years. Both are repaid monthly.`,
      parts:withLabs([ P$("", "Find the total to repay and the monthly repayment for Loan A.", ma, `${eqm(`${$c(P)} + ${$c(P)} ${X} ${dc(ra)} ${X} ${Ta}`, Aa)}; ${eqm(`${$c(Aa)} ${DV} ${12 * Ta}`, ma)} a month.`, { work:3, ans:`${$c(Aa)}; ${ansM(ma)} a month`, ansLab:null, lines:1 }),
        P$("", "Find the total to repay and the monthly repayment for Loan B.", mb, `${eqm(`${$c(P)} + ${$c(P)} ${X} ${dc(rb)} ${X} ${Tb}`, Ab)}; ${eqm(`${$c(Ab)} ${DV} ${12 * Tb}`, mb)} a month.`, { work:3, ans:`${$c(Ab)}; ${ansM(mb)} a month`, ansLab:null, lines:1 }),
        P$("", "Which loan has the smaller repayments? Which costs less overall, and by how much?", Math.abs(Aa - Ab), `Loan B's repayments are smaller, but ${Aa < Ab ? "Loan A" : "Loan B"} costs less overall: ${eq(`${$c(Math.max(Aa, Ab))} ${MINUS} ${$c(Math.min(Aa, Ab))}`, $c(Math.abs(Aa - Ab)))}.`, { ans:`Loan B has smaller repayments; ${Aa < Ab ? "Loan A" : "Loan B"} costs ${$c(Math.abs(Aa - Ab))} less`, ansLab:null, lines:2, work:0 }),
        PT("", "Why can a lower rate still cost more?", "The loan runs for longer, so there are more years of interest.", `Loan B pays ${Tb} years of interest; Loan A pays ${Ta}.`, { lines:2 }) ]) };
  }

  /* =====================================================================
     L  BUYING ON TERMS — a deposit, then a simple interest loan for the balance
     ===================================================================== */
  const ITEMS = ["a television", "a lounge", "a laptop", "a fridge", "a mountain bike", "a washing machine", "a guitar", "a bed", "a drone", "a camera"];
  function qTerms(L, i, o, used){
    const N = person(used);
    for(let t = 0; t < 600; t++){
      const price = 100 * (L === "sweet" ? 100 * R(10, 30) : L === "mild" ? 100 * R(12, 40) : 10 * R(90, 480));
      const dp = L === "sweet" ? 10 : pick([10, 15, 20, 25]), dep = price * dp / 100, bal = price - dep;
      const r = L === "sweet" ? 10 : L === "mild" ? pick([8, 10, 12]) : pick([7.5, 8, 9, 9.5, 11, 12, 12.5, 14]), T = L === "sweet" ? 1 : pick([1, 2, 3]);
      const I = bal * r / 100 * T, A = bal + I, m = 12 * T, rep = A / m;
      if(fc(dep) || fc(I)) continue;
      if((L === "sweet" || L === "mild") && rep % 100) continue;
      if(L === "medium" && fc(rep)) continue;
      const total = dep + (fc(rep) ? Math.round(rep) * m : A);
      const text = `${N} buys ${pick(ITEMS)} priced at <b>${$c(price)}</b> on terms: a <b>${dp}% deposit</b>, then the balance as a loan at <b>${pct(r)} p.a.</b> simple interest over <b>${plural(T, "year")}</b>, repaid monthly.`;
      const parts = [ P$("", "Find the deposit.", dep, eq(`${dc(dp)} ${X} ${$c(price)}`, $c(dep))),
        P$("", "Find the balance owing after the deposit.", bal, eq(`${$c(price)} ${MINUS} ${$c(dep)}`, $c(bal))),
        P$("", "Find the interest on the balance.", I, eq(`${dc(r)} ${X} ${$c(bal)} ${X} ${T}`, $c(I))),
        P$("", `Find each monthly repayment${fc(rep) ? ", to the nearest cent" : ""}.`, rep, eqm(`(${$c(bal)} + ${$c(I)}) ${DV} ${m}`, rep)) ];
      if(L !== "sweet") parts.push(P$("", "How much does the item cost altogether?", total, eq(`${$c(dep)} + ${m} ${X} ${$c(rep)}`, $c(total))),
        P$("", "How much more is that than the cash price?", total - price, eq(`${$c(total)} ${MINUS} ${$c(price)}`, $c(total - price))));
      return { full:true, pc:2, text, parts:withLabs(parts) };
    }
    return qTerms("mild", i, o, used);
  }

  /* =====================================================================
     M  FLUENCY — bare calculations, no working space
     ===================================================================== */
  const FKINDS = ["pct", "one", "int", "tot", "mon", "per", "rate", "time", "dec"];
  function qFluency(L, i, o, used){
    if(!used.fk || !used.fk.length) used.fk = shuffle(FKINDS);
    const k = used.fk.pop(), n = nums(L === "spicy" ? "medium" : L);
    const F = (expr, v, kind, why, ans) => ({ expr, val:v, vk:kind, ans:ans || (kind === "$" ? $c(v) : fh(v)), why });
    if(k === "pct") return F(`${pct(n.r)} of ${$c(n.P)}`, n.I1, "$", eqm(`${dc(n.r)} ${X} ${$c(n.P)}`, n.I1));
    if(k === "one") return F(`${$c(n.P)} at ${pct(n.r)} p.a. → interest for 1 year`, n.I1, "$", eqm(`${dc(n.r)} ${X} ${$c(n.P)}`, n.I1));
    if(k === "int") return F(`${$c(n.P)} at ${pct(n.r)} p.a. for ${n.T} years → interest`, n.I, "$", prn(n, n.T, n.I));
    if(k === "tot") return F(`${$c(n.P)} at ${pct(n.r)} p.a. for ${n.T} years → total`, n.A, "$", eqm(`${$c(n.P)} + ${$c(n.P)} ${X} ${dc(n.r)} ${X} ${n.T}`, n.A));
    if(k === "mon"){ const m = pick([6, 18, 3, 9, 30, 15, 4, 8, 20]); return F(`${m} months → years`, m / 12, "n", eq(`${m} ${DV} 12`, yrsS(m)), yrsS(m)); }
    if(k === "per"){ const r = pick([.5, .75, 1, 1.25, 1.5, 2]); return F(`${pct(r)} per month → % p.a.`, 12 * r, "n", eq(`12 ${X} ${pct(r)}`, pct(12 * r)), pct(12 * r)); }
    if(k === "rate"){ const m = nums(L === "sweet" ? "sweet" : "mild"); return F(`${$c(m.I1)} a year on ${$c(m.P)} → rate`, m.r, "n", eq(`${$c(m.I1)} ${DV} ${$c(m.P)} ${X} 100`, String(m.r)), pct(m.r)); }
    if(k === "time"){ const m = nums(L === "sweet" ? "sweet" : "mild"); return F(`${$c(m.I)} interest at ${$c(m.I1)} a year → years`, m.T, "n", eq(`${$c(m.I)} ${DV} ${$c(m.I1)}`, String(m.T)), String(m.T)); }
    const r = pick([4, 6, 7.5, 12, 2.5, 4.8, 9.25, 0.5, 15, 3.6]); return F(`${pct(r)} as a decimal`, r / 100, "n", eq(`${r} ${DV} 100`, dc(r)), dc(r));
  }
