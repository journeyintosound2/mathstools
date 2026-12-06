  /* =====================================================================
     COMPOUND INTEREST AND DEPRECIATION — WORKSHEET CREATOR: the question bank (2026-12-06)
     MA5-FIN-C-02 "Solve problems involving compound interest and depreciation", built
     beside the teaching tool (interactive-tools/stage-5/number/compound-interest/)
     and its Student Quiz. Money is kept in CENTS throughout; rates are percentages.

     The tool's idea runs through the paper: each period's interest is a percentage of
     what is there NOW, so the same MULTIPLIER is used every period (add 10% is x 1.1),
     and n multiplications are one power. A year-by-year table rounds to the cent every
     year, as a student does; a formula answer is rounded once, at the end.

     Every key reason is written as checkable equations: eq()/eqA() wrap each one in
     <span class="eqn">, and the automated check re-evaluates every one of them
     (x / + -, powers, %, $ and commas), so the key cannot carry a wrong sum.
     The helpers down to "parts" are the Simple Interest creator's, unchanged.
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
  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas",
    "Grace", "Mateo", "Sienna", "Hassan", "Olivia", "Jun", "Aisha", "Ben", "Mei", "Cooper", "Ana", "Billy", "Sana", "Finn", "Leila", "Marco", "Ivy", "Raj"];
  function person(used){
    if(!used.names || !used.names.length) used.names = shuffle(NAMES);
    return used.names.pop();
  }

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

  const COL = { pay:"#1d4ed8", hrs:"#0f766e", wk:"#475569", pct:"#b45309", key:"#15803d", tick:"#111827", guide:"#cbd5e1" };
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

  /* a part: { lab, ask, ansLab, pre, unit, work, lines, ans, why, val, vk } — vk "$" (cents), "n" (number) or "t" (words) */
  const P$ = (lab, ask, c, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"$", ans:ansM(c), why, val:c, vk:"$", work:1 }, o || {});
  const PN = (lab, ask, v, unit, why, o) => Object.assign({ lab, ask, ansLab:"", unit, ans:`${fh(v)} ${unit}`, why, val:v, vk:"n", work:1 }, o || {});
  const PR = (lab, ask, r, why, o) => Object.assign({ lab, ask, ansLab:"", unit:"% p.a.", ans:`${pct(r)} p.a.`, why, val:r, vk:"n", work:1 }, o || {});
  const PT = (lab, ask, ans, why, o) => Object.assign({ lab, ask, ansLab:null, lines:2, ans, why, vk:"t", work:0 }, o || {});
  const labs = "abcdefg";
  const L_ = i => `(${labs[i]})`;
  function withLabs(parts){ if(parts.length > 1) parts.forEach((p, i) => { p.lab = L_(i); }); else parts[0].lab = ""; return parts; }
  const one = (text, part) => ({ text, parts:withLabs([part]) });

  /* ---------------------------------------------------------- compound numbers */
  const fcc = c => Math.abs(c - Math.round(c)) > 1e-4;                 /* a part of a cent (after powers, floats carry dust) */
  const mS = m => String(+(+m).toFixed(6));
  const pw = (m, n) => `${mS(m)}<sup>${n}</sup>`;
  const eqA = (lhs, c) => eqn(`${lhs} ${fcc(c) ? "≈" : "="} ${$c(c)}`);
  const ansC = c => $c(c) + (fcc(c) ? ' <small class="nc">to the nearest cent</small>' : "");
  const PPY = { year:1, half:2, quarter:4, month:12 };
  const PERW = { year:"yearly", half:"half-yearly", quarter:"quarterly", month:"monthly" };
  const UNIT = { year:"year", half:"half-year", quarter:"quarter", month:"month" };
  const halfC = v => Math.abs(v - Math.floor(v) - .5) < .012;
  const tidy = (P, m, k) => { let v = P; for(let i = 0; i < k; i++){ v *= m; if(fcc(v)) return false; } return true; };
  const tW = T => T < 1 ? plural(Math.round(T * 12), "month") : `${fh(T)} year${T > 1 ? "s" : ""}`;
  const PER_R = { half:[10, 8, 6, 12, 5, 4, 7, 9], quarter:[8, 12, 4, 6, 10, 16, 20, 5, 7], month:[12, 6, 18, 24, 9, 3, 4.8, 7.2, 8.4, 3.6] };
  const PER_T = { half:[1, 2, 3, 4, 5], quarter:[1, 1.5, 2, 2.5, 3], month:[.5, 1, 1.5, 2, 3] };
  const THINGS = [["a car", 18000, 42000, 1000], ["a ute", 30000, 64000, 2000], ["a laptop", 1200, 3200, 200], ["a tractor", 60000, 140000, 10000], ["a phone", 1000, 2000, 100],
    ["a caravan", 40000, 90000, 5000], ["a coffee machine", 2000, 6000, 500], ["a delivery van", 36000, 60000, 2000], ["a camera", 1500, 4500, 500], ["a forklift", 20000, 48000, 4000]];
  /* numbers by level. o: { per, dep, T:[…], rates:[…], tidy:k (the first k amounts are whole cents), P:[dollars…] }
     Sweet: round principals, 10% 20% 5% 4% 25%, 2 or 3 years, nothing to round. Mild: friendly rates, 3 to 5 years.
     Medium: any principal in $50s, quarter-percent rates. Spicy: principals in $10s, rates to one decimal place. */
  function nums(L, o){
    o = o || {};
    const per = o.per || "year", ppy = PPY[per], g = o.dep ? -1 : 1;
    let last = null;
    for(let t = 0; t < 600; t++){
      let P, r, T, thing = null;
      if(o.dep){
        thing = pick(THINGS);
        P = 100 * (L === "medium" || L === "spicy" ? (thing[3] / 20) * R(Math.ceil(thing[1] * 20 / thing[3]), Math.floor(thing[2] * 20 / thing[3])) : thing[3] * R(Math.ceil(thing[1] / thing[3]), Math.floor(thing[2] / thing[3])));
        r = pick(o.rates || (L === "sweet" ? [10, 20, 25, 50] : L === "mild" ? [10, 20, 15, 25, 30] : L === "medium" ? [12, 15, 18, 22.5, 12.5, 17.5, 8] : [8, 12, 12.5, 14, 16, 17.5, 18, 22, 22.5, 27.5]));
      } else if(per !== "year"){
        P = 100 * (o.P ? pick(o.P) : L === "spicy" ? 50 * R(20, 480) : pick([1000, 2000, 4000, 5000, 8000, 10000, 20000]));
        r = pick(o.rates || PER_R[per]);
      } else if(L === "sweet"){ P = 100 * pick(o.P || [1000, 2000, 4000, 5000, 8000, 10000, 20000, 2500, 3000, 6000]); r = pick(o.rates || [10, 20, 5, 4, 25]); }
      else if(L === "mild"){ P = 100 * pick(o.P || [1000, 2000, 4000, 5000, 8000, 10000, 20000, 2500, 3000, 6000, 12000, 15000]); r = pick(o.rates || [10, 5, 20, 4, 8, 6, 15, 12, 2.5]); }
      else if(L === "medium"){ P = 100 * 50 * R(12, 480); r = o.rates ? pick(o.rates) : R(6, 50) / 4; }
      else { P = 100 * 10 * R(80, 3600); r = o.rates ? pick(o.rates) : R(15, 139) / 10; }
      T = o.T ? pick(o.T) : per !== "year" ? pick(PER_T[per]) : L === "sweet" ? R(2, 3) : L === "mild" ? R(3, 5) : L === "medium" ? R(3, 8) : R(4, 12);
      const rp = Math.round(r / ppy * 1e9) / 1e9, m = Math.round((1 + g * rp / 100) * 1e12) / 1e12, n = Math.round(T * ppy);
      if(Math.abs(n - T * ppy) > 1e-9) continue;
      const A = P * Math.pow(m, n), I1 = P * rp / 100;
      last = { P, r, T, per, ppy, rp, m, n, g, A, I:Math.abs(A - P), I1, thing:thing && thing[0], bad:true };
      if(o.tidy && !tidy(P, m, o.tidy)) continue;
      if(halfC(A) || halfC(Math.abs(A - P))) continue;
      if(o.ok && !o.ok({ P, r, T, m, n, A, I1 })) continue;
      return { P, r, T, per, ppy, rp, m, n, g, A, I:Math.abs(A - P), I1, thing:thing && thing[0] };
    }
    return last;      /* nothing fitted (fixed numbers that land on half a cent): the caller sees .bad and picks again */
  }
  const at = (n, k) => n.P * Math.pow(n.m, k);
  const comp = n => `compounded ${PERW[n.per]}`;
  const INVS = ["a term deposit", "an investment account", "a savings account", "a fixed-term investment", "a credit union account", "a managed fund"];
  const invS = (N, n) => `${N} invests <b>${$c(n.P)}</b> in ${pick(INVS)} paying <b>${pct(n.r)} p.a.</b>, <b>${comp(n)}</b>`;
  const loanS = (N, n) => `${N} borrows <b>${$c(n.P)}</b> at <b>${pct(n.r)} p.a.</b>, <b>${comp(n)}</b>, and makes no repayments`;
  const stem = (ctx, N, n) => ctx === "inv" ? invS(N, n) : loanS(N, n);
  const ctxOf = i => i % 3 === 2 ? "loan" : "inv";
  const depS = (N, n) => `${N} buys ${n.thing} for <b>${$c(n.P)}</b>. It loses <b>${pct(n.r)}</b> of its value every year`;
  const it = n => n.thing.replace(/^an? /, "the ");
  const perWhy = n => n.per === "year" ? "" : `${eq(`${pct(n.r)} ${DV} ${n.ppy}`, pct(n.rp))} each ${UNIT[n.per]}, and ${tW(n.T)} is ${eq(`${fh(n.T)} ${X} ${n.ppy}`, String(n.n))} ${UNIT[n.per]}s. `;
  const whyA = n => `${perWhy(n)}Each ${UNIT[n.per]} is ${X} ${mS(n.m)}: ${eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A)}.`;
  const PX = (lab, ask, v, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"×", ans:`× ${mS(v)}`, why, val:v, vk:"n", work:0 }, o || {});
  const PP = (lab, ask, v, why, o) => Object.assign({ lab, ask, ansLab:"", unit:"%", ans:pct(v), why, val:v, vk:"n", work:1 }, o || {});
  const PA = (lab, ask, c, why, o) => P$(lab, ask, c, why, Object.assign({ ans:ansC(c) }, o || {}));
  /* a year-by-year table as a student builds it: the interest is rounded to the cent every year */
  function yby(n, k){
    const rows = []; let s = n.P;
    for(let y = 1; y <= k; y++){ const ch = Math.round(s * n.rp / 100), e = s + n.g * ch; rows.push({ y, s, ch, e }); s = e; }
    return rows;
  }

  /* =====================================================================
     A  YEAR BY YEAR — the teaching tool's table: a percentage of what is there NOW
     ===================================================================== */
  function qYears(L, i, o, used){
    const N = person(used);
    const dep = L === "spicy" && i % 2 === 1, per = L === "spicy" && !dep ? "quarter" : "year";
    const k = L === "sweet" ? 3 : 4;
    const n = dep ? nums("mild", { dep:true, T:[k], tidy:L === "spicy" ? 0 : k }) : per === "quarter" ? nums("mild", { per, T:[1], tidy:0 })
      : nums(L === "medium" ? "medium" : L === "mild" ? "mild" : "sweet", { T:[k], tidy:L === "medium" ? 0 : k, rates:L === "mild" ? [10, 5, 20, 4, 15, 8] : null, P:L === "mild" ? [2000, 4000, 5000, 8000, 10000, 20000] : null });
    const rows = yby(n, k), U = per === "quarter" ? "Quarter" : "Year", u = U.toLowerCase(), chg = dep ? "Loss" : "Interest", end = rows[k - 1].e, tot = Math.abs(end - n.P);
    const given = (r, c) => L === "sweet" ? (r === 0 || (r === 1 && c === "s")) : (r === 0 && c === "s");
    const cell = (r, c, v) => given(r, c) ? $c(v) : B($c(v));
    const head = [U, "Start", `${chg} (${pct(n.rp)})`, "End"];
    const body = rows.map((w, r) => [String(w.y), cell(r, "s", w.s), cell(r, "ch", w.ch), cell(r, "e", w.e)]);
    const why = rows.map(w => `${U} ${w.y}: ${eqn(`${pct(n.rp)} of ${$c(w.s)} ${fc(w.s * n.rp / 100) ? "≈" : "="} ${$c(w.ch)}`)}, ${eq(`${$c(w.s)} ${dep ? MINUS : "+"} ${$c(w.ch)}`, $c(w.e))}`).join("; ") + ".";
    const text = dep ? `${depS(N, n)}. Complete the table for the first ${k} years.${L === "medium" || L === "spicy" ? " Round to the nearest cent each year." : ""}`
      : per === "quarter" ? `${N} invests <b>${$c(n.P)}</b> at <b>${pct(n.r)} p.a.</b>, <b>compounded quarterly</b>, so each quarter earns ${pct(n.rp)}. Complete the table for the first year. Round to the nearest cent each quarter.`
      : `${invS(N, n)}. Complete the table: each year's interest is ${pct(n.r)} of that year's <b>Start</b>.${L === "medium" ? " Round to the nearest cent each year." : ""}`;
    const parts = [ PT("", "Complete the table.", "", why, { lines:0 }),
      P$("", dep ? `How much value has ${it(n)} lost after ${k} years?` : `How much interest is earned altogether?`, tot, eq(`${$c(dep ? n.P : end)} ${MINUS} ${$c(dep ? end : n.P)}`, $c(tot))) ];
    if(L === "sweet") parts.push(PT("", "Is the interest the same every year? Explain why.", "No: it grows each year.", `Each year's interest is ${pct(n.r)} of a bigger Start, because the interest stays in.`, { lines:2 }));
    else if(L === "mild") parts.push(PX("", "What single number takes each Start to its End?", n.m, `${eq(`100% + ${pct(n.r)}`, pct(100 + n.r))}, and ${eq(`${$c(rows[0].e)} ${DV} ${$c(rows[0].s)}`, mS(n.m))}.`));
    else { const ratio = rows[0].e / rows[0].s, exact = Math.abs(ratio - n.m) < 1e-9;
      parts.push(PT("", `Work out End ${DV} Start for each ${u}. What do you notice?`, `It is always ${mS(n.m)}${exact ? "" : " (to 4 decimal places)"}.`, `${dep ? "Taking off" : "Adding"} ${pct(n.rp)} is multiplying by ${mS(n.m)}: ${eqn(`${$c(rows[0].e)} ${DV} ${$c(rows[0].s)} ${exact ? "=" : "≈"} ${mS(exact ? n.m : Math.round(ratio * 1e4) / 1e4)}`)}.`, { lines:2 })); }
    return { full:true, pc:1, side:true, text, fig:(op, key) => tableHTML([head].concat(body), op, key, "ci"), parts:withLabs(parts) };
  }

  /* =====================================================================
     B  THE MULTIPLIER — add 6% is x 1.06; lose 15% is x 0.85; and back again
     ===================================================================== */
  function qMult(L, i, o, used){
    const fresh = (pool, tag) => { const left = pool.filter(v => !used.has(tag + v)); const v = pick(left.length ? left : pool); used.add(tag + v); return v; };
    const k = L === "sweet" ? ["inc", "inc", "pow"][i % 3] : L === "mild" ? ["dec", "rate", "inc", "rateD"][i % 4] : L === "medium" ? ["per", "dec", "read", "rate"][i % 4] : ["over", "overD", "per", "read"][i % 4];
    if(k === "inc"){ const r = fresh(L === "sweet" ? [10, 20, 5, 25, 50, 4, 6, 8, 3, 12, 15] : [2.5, 7.5, 12.5, 4.5, 3.5, 6.5, 1.5], "mi");
      return one(`An amount <b>grows by ${pct(r)}</b>. What single number is it multiplied by?`, PX("", "", 1 + r / 100, `${eq(`100% + ${pct(r)}`, pct(100 + r))}, and ${pct(100 + r)} as a decimal is ${mS(1 + r / 100)}.`)); }
    if(k === "dec"){ const r = fresh(L === "mild" ? [10, 20, 25, 15, 5, 30, 50] : [12, 12.5, 17.5, 22.5, 8, 35, 2.5], "md");
      return one(`A value <b>falls by ${pct(r)}</b>. What single number is it multiplied by?`, PX("", "", 1 - r / 100, `${eq(`100% ${MINUS} ${pct(r)}`, pct(100 - r))}, and ${pct(100 - r)} as a decimal is ${mS(1 - r / 100)}.`)); }
    if(k === "rate" || k === "rateD"){ const down = k === "rateD", r = fresh(down ? [15, 20, 12, 25, 8, 30] : [4.5, 6, 2.5, 7.5, 12, 3.5, 8, 1.5], "mr" + down), m = 1 + (down ? -r : r) / 100;
      return one(`Each year an amount is multiplied by <b>${mS(m)}</b>. What percentage ${down ? "decrease" : "increase"} is that?`,
        PP("", "", r, `${mS(m)} is ${pct(m * 100)}: ${eq(down ? `100% ${MINUS} ${pct(m * 100)}` : `${pct(m * 100)} ${MINUS} 100%`, pct(r))}.`, { work:0 })); }
    if(k === "pow"){ const r = fresh([10, 20, 5], "mp"), n = R(3, 6), m = 1 + r / 100;
      return one(`An amount grows by ${pct(r)} every year for <b>${n} years</b>. Write the ${n} multiplications as one power.`,
        PT("", "", `${X} ${pw(m, n)}`, `${Array(n).fill(X + " " + mS(m)).join(" ")} is ${X} ${mS(m)}, ${n} times.`, { lines:1, ansLab:null })); }
    if(k === "per"){ const per = pick(["quarter", "month", "half"]), r = fresh(PER_R[per], "mq" + per), rp = Math.round(r / PPY[per] * 1e9) / 1e9;
      return one(`Interest is <b>${pct(r)} p.a., compounded ${PERW[per]}</b>. What is the amount multiplied by each ${UNIT[per]}?`,
        PX("", "", 1 + rp / 100, `${eq(`${pct(r)} ${DV} ${PPY[per]}`, pct(rp))} each ${UNIT[per]}, and ${eq(`100% + ${pct(rp)}`, pct(100 + rp))}.`, { work:1 })); }
    if(k === "read"){ const per = pick(["year", "quarter", "month"]), r = pick(per === "year" ? [4.5, 6, 7.5, 3] : PER_R[per].filter(v => v % 1 === 0)), n = nums("mild", { per, rates:[r], T:per === "year" ? [4, 5, 6, 7] : null });
      return { full:true, pc:3, text:`An investment is worth <b>${$c(n.P)} ${X} ${pw(n.m, n.n)}</b> at the end. Interest is compounded ${PERW[per]}.`, parts:withLabs([
        P$("", "How much was invested?", n.P, `The number in front of the power is the principal.`, { work:0 }),
        PP("", `What is the interest rate each ${UNIT[per]}?`, n.rp, `${mS(n.m)} is ${pct(n.m * 100)}: ${eq(`${pct(n.m * 100)} ${MINUS} 100%`, pct(n.rp))}.`, { work:0 }),
        PN("", `For how many ${UNIT[per]}s is it invested?`, n.n, UNIT[per] + "s", `The power counts the ${UNIT[per]}s${per === "year" ? "" : `: ${eq(`${n.n} ${DV} ${n.ppy}`, fh(n.T))} year${n.T === 1 ? "" : "s"}`}.`, { work:0 }) ]) }; }
    const down = k === "overD"; let r, n, tot;
    for(let t = 0; t < 200; t++){ r = pick(down ? [10, 20, 50, 25, 30] : [10, 20, 5, 50, 25, 30]); n = pick([2, 3]); tot = Math.abs(Math.pow(1 + (down ? -r : r) / 100, n) - 1) * 100;
      if(Math.abs(tot * 100 - Math.round(tot * 100)) < 1e-7 && !used.has("mo" + down + r + n)) break; }
    if(Math.abs(tot * 100 - Math.round(tot * 100)) > 1e-7){ r = 10; n = 2; tot = down ? 19 : 21; }      /* every exact one has been used: the plainest again */
    used.add("mo" + down + r + n); tot = Math.round(tot * 100) / 100;
    const m = 1 + (down ? -r : r) / 100, mm = Math.round(Math.pow(m, n) * 1e6) / 1e6;
    return { full:true, pc:2, text:`A ${down ? "value falls" : "price rises"} by <b>${pct(r)} every year</b> for <b>${n} years</b>.`, parts:withLabs([
      PX("", `What is it multiplied by altogether?`, mm, `${eq(pw(m, n), mS(mm))}.`, { work:1 }),
      PP("", `What is the overall percentage ${down ? "decrease" : "increase"}? (It is not ${pct(n * r)}.)`, tot, `${mS(mm)} is ${pct(mm * 100)} of the start: ${eq(down ? `100% ${MINUS} ${pct(mm * 100)}` : `${pct(mm * 100)} ${MINUS} 100%`, pct(tot))}.`) ]) };
  }

  /* =====================================================================
     C  COMPOUND INTEREST — the final amount and the interest
     ===================================================================== */
  function qAmount(L, i, o, used){
    const N = person(used), ctx = ctxOf(i), end = c => c === "inv" ? "What is the investment worth at the end?" : `How much does ${N} owe at the end?`;
    if(L === "sweet"){
      const n = nums("sweet", { tidy:3 });
      if(i % 2 === 0) return { full:true, pc:2, text:`${invS(N, n)}.`, parts:withLabs([
        P$("", "How much is it worth after 1 year?", at(n, 1), `${eq(`${pct(n.r)} of ${$c(n.P)}`, $c(n.I1))}; ${eq(`${$c(n.P)} + ${$c(n.I1)}`, $c(at(n, 1)))}.`),
        P$("", "How much is it worth after 2 years?", at(n, 2), `${eq(`${pct(n.r)} of ${$c(at(n, 1))}`, $c(at(n, 2) - at(n, 1)))}; ${eq(`${$c(at(n, 1))} + ${$c(at(n, 2) - at(n, 1))}`, $c(at(n, 2)))}.`) ]) };
      return one(`${invS(N, n)} for <b>${n.T} years</b>. What is it worth at the end?`,
        PA("", "", n.A, whyA(n), { ansLab:"Amount =", work:2 }));
    }
    if(L === "mild"){
      const n = nums("mild");
      if(i % 3 === 2) return { full:true, pc:2, text:`${stem(ctx, N, n)} for <b>${n.T} years</b>.`, parts:withLabs([
        PA("", end(ctx), n.A, whyA(n)), PA("", `How much of that is interest?`, n.I, eq(`${$c(n.A)} ${MINUS} ${$c(n.P)}`, $c(n.I))) ]) };
      return one(`${stem(ctx, N, n)} for <b>${n.T} years</b>. ${end(ctx)}`, PA("", "", n.A, whyA(n), { ansLab:"Amount =", work:2 }));
    }
    if(L === "medium"){
      const n = nums("medium");
      if(i % 2 === 0) return one(`${stem(ctx, N, n)} for <b>${n.T} years</b>. Use <i>A</i> = <i>P</i>(1 + <i>R</i>)<sup><i>n</i></sup> to find the final amount.`,
        PA("", "", n.A, `<i>P</i> = ${$c(n.P)}, <i>R</i> = ${dc(n.r)}, <i>n</i> = ${n.n}: ${eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A)}.`, { ansLab:"<i>A</i> =", work:2 }));
      return { full:true, pc:3, text:`${stem(ctx, N, n)} for <b>${n.T} years</b>.`, parts:withLabs([
        PT("", "Write down <i>P</i>, <i>R</i> (as a decimal) and <i>n</i>.", `P = ${$c(n.P)}, R = ${dc(n.r)}, n = ${n.n}`, `${pct(n.r)} as a decimal: ${eq(`${n.r} ${DV} 100`, dc(n.r))}.`, { lines:1 }),
        PA("", "Find the final amount.", n.A, eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A)),
        PA("", "Find the interest.", n.I, eq(`${$c(n.A)} ${MINUS} ${$c(n.P)}`, $c(n.I))) ]) };
    }
    const n = nums("spicy", { T:[4, 5, 6, 8, 10, 12], ok:v => !fc(v.I1) });
    if(i % 2 === 0){ const sI = n.n * n.I1; return { full:true, pc:3, text:`${invS(N, n)} for <b>${n.T} years</b>.`, parts:withLabs([
      PA("", "Find the final amount.", n.A, eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A)),
      PA("", "Find the interest earned.", n.I, eq(`${$c(n.A)} ${MINUS} ${$c(n.P)}`, $c(n.I))),
      PA("", "Simple interest at the same rate would earn less. How much of the interest is <b>interest on interest</b>?", n.I - sI, `Simple interest: ${eq(`${n.n} ${X} ${$c(n.I1)}`, $c(sI))}. ${eq(`${$c(n.I)} ${MINUS} ${$c(sI)}`, $c(n.I - sI))}.`) ]) }; }
    const n2 = nums("spicy", { T:[3, 4, 5, 6] });
    return { full:true, pc:3, text:`${N} splits some savings between two investments, both compounded yearly: <b>${$c(n.P)}</b> at <b>${pct(n.r)} p.a.</b> for <b>${n.T} years</b>, and <b>${$c(n2.P)}</b> at <b>${pct(n2.r)} p.a.</b> for <b>${n2.T} years</b>.`,
      parts:withLabs([ PA("", "Find the final amount of the first.", n.A, eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A)), PA("", "Find the final amount of the second.", n2.A, eqA(`${$c(n2.P)} ${X} ${pw(n2.m, n2.n)}`, n2.A)),
        PA("", "Find the total interest earned.", Math.round(n.A) + Math.round(n2.A) - n.P - n2.P, eq(`${$c(n.A)} + ${$c(n2.A)} ${MINUS} ${$c(n.P)} ${MINUS} ${$c(n2.P)}`, $c(Math.round(n.A) + Math.round(n2.A) - n.P - n2.P))) ]) };
  }

  /* =====================================================================
     D  OTHER COMPOUNDING PERIODS — the rate for each period, and how many periods
     ===================================================================== */
  function qPeriods(L, i, o, used){
    const N = person(used);
    if(L === "spicy" && i % 2 === 0){
      const P = 100 * pick([5000, 8000, 10000, 20000, 25000, 40000]), r = pick([6, 12, 9, 7.2, 8.4, 4.8]), T = pick([2, 3, 5, 10]);
      const y = nums("mild", { P:[P / 100], rates:[r], T:[T] }), mo = nums("mild", { per:"month", P:[P / 100], rates:[r], T:[T] }), d = Math.round(mo.A) - Math.round(y.A);
      if(y.bad || mo.bad) return qPeriods(L, i, o, used);
      return { full:true, pc:3, text:`${N} has <b>${$c(P)}</b> to invest for <b>${T} years</b> at <b>${pct(r)} p.a.</b> One account compounds <b>yearly</b>; another compounds <b>monthly</b>.`, parts:withLabs([
        PA("", "Find the final amount, compounded yearly.", y.A, eqA(`${$c(P)} ${X} ${pw(y.m, y.n)}`, y.A)),
        PA("", "Find the final amount, compounded monthly.", mo.A, whyA(mo)),
        PA("", "How much more does monthly compounding earn? Why is it more?", d, `${eq(`${$c(mo.A)} ${MINUS} ${$c(y.A)}`, $c(d))}. The interest is added sooner, so it starts earning interest sooner.`, { lines:1 }) ]) };
    }
    const per = L === "sweet" ? "half" : L === "mild" ? pick(["half", "quarter"]) : L === "medium" ? pick(["quarter", "month"]) : pick(["month", "quarter"]);
    const n = nums(L === "sweet" || L === "mild" ? "mild" : L, { per, T:L === "sweet" ? [1, 1.5] : null, rates:L === "sweet" ? [10, 8, 20] : null, tidy:L === "sweet" ? 2 : 0 }), u = UNIT[per];
    if(L === "medium" && i % 2 === 1) return one(`${invS(N, n)} for <b>${tW(n.T)}</b>. What is it worth at the end?`, PA("", "", n.A, whyA(n), { ansLab:"Amount =", work:2 }));
    const parts = [ PP("", `What is the interest rate each ${u}?`, n.rp, eq(`${pct(n.r)} ${DV} ${n.ppy}`, pct(n.rp))),
      PN("", `How many ${u}s are there in ${tW(n.T)}?`, n.n, u + "s", eq(`${fh(n.T)} ${X} ${n.ppy}`, String(n.n))),
      PA("", "Find the final amount.", n.A, `Each ${u} is ${X} ${mS(n.m)}: ${eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A)}.`) ];
    if(L === "spicy") parts.push(PA("", "Find the interest.", n.I, eq(`${$c(n.A)} ${MINUS} ${$c(n.P)}`, $c(n.I))));
    return { full:true, pc:parts.length > 3 ? 2 : 3, text:`${stem(L === "spicy" ? "loan" : "inv", N, n)} for <b>${tW(n.T)}</b>.`, parts:withLabs(parts) };
  }

  /* =====================================================================
     E  DEPRECIATION — the same idea with a multiplier under 1
     ===================================================================== */
  function qDep(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){ const n = nums("sweet", { dep:true, T:[2], tidy:2 });
      return { full:true, pc:2, text:`${depS(N, n)}.`, parts:withLabs([
        P$("", "What is it worth after 1 year?", at(n, 1), `${eq(`${pct(n.r)} of ${$c(n.P)}`, $c(n.I1))}; ${eq(`${$c(n.P)} ${MINUS} ${$c(n.I1)}`, $c(at(n, 1)))}.`),
        P$("", "What is it worth after 2 years?", at(n, 2), `${eq(`${pct(n.r)} of ${$c(at(n, 1))}`, $c(at(n, 1) - at(n, 2)))}; ${eq(`${$c(at(n, 1))} ${MINUS} ${$c(at(n, 1) - at(n, 2))}`, $c(at(n, 2)))}.`) ]) }; }
    const keepW = n => `Losing ${pct(n.r)} keeps ${pct(100 - n.r)}, so each year is ${X} ${mS(n.m)}: ${eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A)}.`;
    if(L === "mild"){ const n = nums("mild", { dep:true, T:[2, 3, 4] });
      if(i % 2 === 0) return one(`${depS(N, n)}. What is it worth after <b>${n.T} years</b>?`, PA("", "", n.A, keepW(n), { ansLab:"Value =", work:2 }));
      return { full:true, pc:2, text:`${depS(N, n)}.`, parts:withLabs([ PA("", `What is it worth after ${n.T} years?`, n.A, keepW(n)),
        PA("", "How much value has it lost?", n.I, eq(`${$c(n.P)} ${MINUS} ${$c(n.A)}`, $c(n.I))) ]) }; }
    if(L === "medium"){ const n = nums("medium", { dep:true, T:[3, 4, 5, 6] });
      return { full:true, pc:2, text:`${depS(N, n)}.`, parts:withLabs([ PA("", `What is it worth after ${n.T} years?`, n.A, keepW(n)),
        PA("", "How much value has it lost?", n.I, eq(`${$c(n.P)} ${MINUS} ${$c(n.A)}`, $c(n.I))) ]) }; }
    const n = nums("spicy", { dep:true, T:[4, 5, 6, 8], rates:[10, 12.5, 15, 20, 8, 12] }), left = Math.round(Math.pow(n.m, n.n) * 1000) / 10;
    let h = 0, v = 1; while(v >= .5){ v *= n.m; h++; }
    return { full:true, pc:3, text:`${depS(N, n)}.`, parts:withLabs([ PA("", `What is it worth after ${n.T} years?`, n.A, keepW(n)),
      PP("", `What percentage of its price is it still worth then? (1 decimal place)`, left, eqn(`${pw(n.m, n.n)} ≈ ${mS(Math.round(Math.pow(n.m, n.n) * 1000) / 1000)}`) + `, which is ${pct(left)}.`),
      PN("", "After how many whole years is it first worth less than half its price?", h, "years", `${eqn(`${pw(n.m, h - 1)} ≈ ${mS(Math.round(Math.pow(n.m, h - 1) * 1000) / 1000)}`)} (still over half); ${eqn(`${pw(n.m, h)} ≈ ${mS(Math.round(Math.pow(n.m, h) * 1000) / 1000)}`)} (under half).`) ]) };
  }

  /* =====================================================================
     F  COMPOUND AND SIMPLE, SIDE BY SIDE — where the extra comes from
     ===================================================================== */
  function qVersus(L, i, o, used){
    const N = person(used);
    const n = L === "sweet" ? nums("sweet", { T:[3], tidy:3 }) : L === "mild" ? nums("mild", { T:[4], tidy:4, rates:[10, 20, 5], P:[2000, 4000, 8000, 10000, 20000] })
      : nums(L === "medium" ? "mild" : "medium", { T:[L === "medium" ? 5 : 10], ok:v => !fc(v.I1) });
    const ys = L === "sweet" ? [1, 2, 3] : L === "mild" ? [1, 2, 3, 4] : L === "medium" ? [1, 2, 3, 4, 5] : [1, 2, 5, 10];
    const S = k => n.P + k * n.I1, C = k => Math.round(at(n, k));
    const head = ["Year", "Simple interest", "Compound interest", "Difference"];
    const cell = (r, v) => L === "sweet" && r === 0 ? $c(v) : B($c(v));
    const body = ys.map((k, r) => [String(k), cell(r, S(k)), cell(r, C(k)), cell(r, C(k) - S(k))]);
    const last = ys[ys.length - 1];
    const why = `Simple: add ${$c(n.I1)} every year, so ${eq(`${$c(n.P)} + ${last} ${X} ${$c(n.I1)}`, $c(S(last)))}. Compound: ${X} ${mS(n.m)} every year, so ${eqA(`${$c(n.P)} ${X} ${pw(n.m, last)}`, at(n, last))}.`;
    const parts = [ PT("", `Complete the table: the value at the end of each year.`, "", why, { lines:0 }),
      PT("", "Why is there no difference after 1 year?", "In year 1 both pay interest on the same amount, the principal.", `Both add ${eq(`${pct(n.r)} of ${$c(n.P)}`, $c(n.I1))}. From year 2, compound interest is also paid on the earlier interest.`, { lines:2 }) ];
    if(L === "sweet") parts.push(P$("", `Year 2's extra is interest on year 1's interest. Check: find ${pct(n.r)} of ${$c(n.I1)}.`, n.I1 * n.r / 100, eq(`${pct(n.r)} of ${$c(n.I1)}`, $c(n.I1 * n.r / 100)) + `, the same as the difference after 2 years.`));
    else parts.push(PT("", "Describe how the difference changes from year to year.", "It grows, and by more each year.", `The differences are ${ys.map(k => $c(C(k) - S(k))).join(", ")}: more and more of the interest is interest on interest.`, { lines:2 }));
    return { full:true, pc:1, side:true, text:`${N} invests <b>${$c(n.P)}</b> at <b>${pct(n.r)} p.a.</b> Compare simple interest with interest compounded yearly.${L === "medium" || L === "spicy" ? " Round to the nearest cent." : ""}`,
      fig:(op, key) => tableHTML([head].concat(body), op, key, "ci"), parts:withLabs(parts) };
  }

  /* =====================================================================
     G  THE CURVE — the table's values make a graph that bends
     ===================================================================== */
  const GW = 98, GH = 80;
  const curvePts = (P, m, x1) => { const p = []; for(let x = 0; x <= x1 + 1e-9; x += x1 / 40) p.push([x, P * Math.pow(m, x)]); return p; };
  function qCurve(L, i, o, used){
    const N = person(used), dol = v => Math.round(v);
    if(L === "sweet" || L === "mild"){
      const [P, r, yU, yMax] = pick(L === "sweet" ? [[1000, 10, 200, 2400], [2000, 10, 400, 4800], [1000, 20, 400, 4400], [500, 10, 100, 1200]] : [[1000, 10, 200, 2800], [2000, 8, 400, 4400], [5000, 10, 1000, 14000], [1000, 15, 500, 4500], [4000, 6, 500, 7500]]);
      const m = 1 + r / 100, xM = L === "sweet" ? 8 : 10, xs = L === "sweet" ? [0, 2, 4, 6, 8] : [0, 2, 4, 6, 8, 10], V = x => dol(P * Math.pow(m, x));
      const g = { xMax:xM, xUnit:.5, xEvery:2, yMax, yUnit:yU, yEvery:2, xName:"Years", yName:"Value ($)", fy:fy$, wmm:GW, hmm:GH + 8,
        lines:[{ pts:curvePts(P, m, xM), keyOnly:true }, { pts:[[0, P], [xM, P + xM * P * r / 100]], dash:"1.4 1.2", col:"#b45309", name:"simple interest", nameAt:[xM * .74, P + xM * P * r / 100 * .74 - yU * 1.15], w:.5 }], dots:xs.map(x => Object.assign([x, V(x)], { keyOnly:true })) };
      let pass = 0; const tg = L === "sweet" ? 1.5 * P : 2 * P; while(P * Math.pow(m, pass) < tg) pass++;
      const parts = [ PT("", "Plot the values from the table and join them with a smooth curve.", "A curve that bends upwards.", `It starts at (0, ${P}) and passes through (${xM}, ${V(xM)}).`, { lines:0 }),
        PT("", "The dashed line is simple interest at the same rate. How is your curve different?", "The curve is above the line and pulls further away; it is not straight.", `Simple interest adds ${fy$(P * r / 100)} every year. Compound interest adds more each year.`, { lines:2 }),
        PN("", `During which year does the investment first pass <b>${fy$(tg)}</b>?`, pass, "", `After ${pass - 1} years: ${eqn(`${fy$(P)} ${X} ${pw(m, pass - 1)} ≈ ${fy$(V(pass - 1))}`)}; after ${pass} years: ${eqn(`${fy$(P)} ${X} ${pw(m, pass)} ≈ ${fy$(V(pass))}`)}.`, { pre:"year", ans:`year ${pass}`, work:0 }) ];
      return { full:true, side:true, tblTop:true, text:`${N} invests <b>${fy$(P)}</b> at <b>${pct(r)} p.a.</b>, compounded yearly. The table gives its value to the nearest dollar.`,
        fig:(op, key) => graphSVG(g, op, key),
        tbl:(op, key) => tableHTML([["Year"].concat(xs.map(String)), ["Value ($)"].concat(xs.map(x => String(V(x)).replace(/\B(?=(\d{3})+$)/g, ",")))], op, key, "vals"),
        parts:withLabs(parts) };
    }
    if(L === "medium"){
      const [P, r, yU, yMax] = pick([[1000, 10, 200, 2800], [2000, 10, 400, 5600], [5000, 8, 1000, 11000], [1000, 12, 250, 3250]]), m = 1 + r / 100, xs = [0, 2, 4, 6, 8, 10];
      const C = x => dol(P * Math.pow(m, x)), S = x => P + x * P * r / 100, cm = v => String(v).replace(/\B(?=(\d{3})+$)/g, ",");
      const g = { xMax:10, xUnit:.5, xEvery:2, yMax, yUnit:yU, yEvery:2, xName:"Years", yName:"Value ($)", fy:fy$, wmm:GW, hmm:GH + 8,
        lines:[{ pts:curvePts(P, m, 10), keyOnly:true }, { pts:[[0, P], [10, S(10)]], keyOnly:true }], dots:xs.flatMap(x => [Object.assign([x, C(x)], { keyOnly:true }), Object.assign([x, S(x)], { keyOnly:true })]) };
      return { full:true, side:true, tblTop:true, text:`<b>${fy$(P)}</b> is invested at <b>${pct(r)} p.a.</b> Compare simple interest with interest compounded yearly. Give compound values to the nearest dollar.`,
        fig:(op, key) => graphSVG(g, op, key),
        tbl:(op, key) => tableHTML([["Year"].concat(xs.map(String)), ["Simple ($)"].concat(xs.map(x => x === 0 ? cm(P) : B(cm(S(x))))), ["Compound ($)"].concat(xs.map(x => x === 0 ? cm(P) : B(cm(C(x)))))], op, key, "vals"),
        parts:withLabs([ PT("", "Complete the table.", "", `Simple: ${eq(`${fy$(P)} + 10 ${X} ${fy$(P * r / 100)}`, fy$(S(10)))}. Compound: ${eqn(`${fy$(P)} ${X} ${pw(m, 10)} ≈ ${fy$(C(10))}`)}.`, { lines:0 }),
          PT("", "Plot both sets of points. Join one with a ruler and the other with a smooth curve.", "Simple interest is the straight line; compound interest is the curve.", `Both start at (0, ${cm(P)}).`, { lines:0 }),
          P$("", "How far apart are they after 10 years?", 100 * (C(10) - S(10)), eq(`${fy$(C(10))} ${MINUS} ${fy$(S(10))}`, fy$(C(10) - S(10)))) ]) };
    }
    const [P, r, yU] = pick([[20000, 20, 2000], [40000, 15, 4000], [30000, 25, 3000], [10000, 20, 1000], [24000, 12.5, 2000]]), m = 1 - r / 100, xs = [0, 1, 2, 3, 4, 6, 8], V = x => dol(P * Math.pow(m, x)), cm = v => String(v).replace(/\B(?=(\d{3})+$)/g, ",");
    let h = 0; while(P * Math.pow(m, h) >= P / 2) h++;
    const g = { xMax:8, xUnit:.5, xEvery:2, yMax:P, yUnit:yU, yEvery:2, xName:"Years", yName:"Value ($)", fy:fy$, wmm:GW, hmm:GH + 8, lines:[{ pts:curvePts(P, m, 8), keyOnly:true }], dots:xs.map(x => Object.assign([x, V(x)], { keyOnly:true })) };
    return { full:true, side:true, tblTop:true, text:`A machine costs <b>${fy$(P)}</b> and loses <b>${pct(r)}</b> of its value every year. Give values to the nearest dollar.`,
      fig:(op, key) => graphSVG(g, op, key),
      tbl:(op, key) => tableHTML([["Year"].concat(xs.map(String)), ["Value ($)"].concat(xs.map(x => x === 0 ? cm(P) : B(cm(V(x)))))], op, key, "vals"),
      parts:withLabs([ PT("", "Complete the table.", "", `Each year is ${X} ${mS(m)}: ${eqn(`${fy$(P)} ${X} ${pw(m, 8)} ≈ ${fy$(V(8))}`)}.`, { lines:0 }),
        PT("", "Plot the points and join them with a smooth curve.", "A curve that falls quickly, then flattens.", `It starts at (0, ${cm(P)}).`, { lines:0 }),
        PN("", "After how many whole years is it first worth less than half its cost?", h, "years", `${eqn(`${fy$(P)} ${X} ${pw(m, h - 1)} ≈ ${fy$(V(h - 1))}`)}; ${eqn(`${fy$(P)} ${X} ${pw(m, h)} ≈ ${fy$(V(h))}`)}; half is ${fy$(P / 2)}.`, { work:0 }),
        PT("", "Will the value ever reach $0? Explain.", `No. It always keeps ${pct(100 - r)} of what is left.`, `Multiplying by ${mS(m)} makes it smaller, but never zero.`, { lines:2 }) ]) };
  }

  /* =====================================================================
     H  WORK BACKWARDS — the principal (divide), the time and the rate (trial)
     ===================================================================== */
  function qBack(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){ const n = nums("sweet", { T:[i % 2 ? 2 : 1], tidy:2, rates:[10, 20, 5, 25] });
      return one(`An account pays <b>${pct(n.r)} p.a.</b>, compounded yearly. After <b>${tW(n.T)}</b> it holds <b>${$c(n.A)}</b>. How much was put in at the start?`,
        P$("", "", n.P, `Each year was ${X} ${mS(n.m)}, so go back with ${DV} ${mS(n.m)}: ${eq(`${$c(n.A)} ${DV} ${n.T === 1 ? mS(n.m) : pw(n.m, n.n)}`, $c(n.P))}.`, { ansLab:"Start =", work:2 })); }
    if(L === "mild"){ const n = nums("mild", { T:[2, 3], tidy:3, rates:[10, 20, 5, 4, 25] });
      return { full:true, pc:2, text:`${N} invested some money at <b>${pct(n.r)} p.a.</b>, compounded yearly. After <b>${n.T} years</b> it is worth <b>${$c(n.A)}</b>.`, parts:withLabs([
        PX("", "What was the amount multiplied by each year?", n.m, eq(`100% + ${pct(n.r)}`, pct(100 + n.r))),
        P$("", `How much did ${N} invest?`, n.P, `Undo the multiplying: ${eq(`${$c(n.A)} ${DV} ${pw(n.m, n.n)}`, $c(n.P))}.`) ]) }; }
    const k = L === "medium" ? ["P", "T"][i % 2] : ["T2", "R", "P"][i % 3];
    if(k === "P"){ const X$ = 100 * pick(L === "medium" ? [5000, 10000, 20000, 8000, 50000] : [7500, 12000, 18000, 24000, 36000, 45000, 60000]), r = pick(L === "medium" ? [10, 5, 8, 4, 6] : [3.5, 4.5, 5.5, 6.5, 7.5, 9]), T = R(2, L === "medium" ? 5 : 9), m = 1 + r / 100, P = X$ / Math.pow(m, T);
      if(halfC(P)) return qBack(L, i, o, used);
      return one(`${N} wants to have <b>${$c(X$)}</b> in <b>${T} years</b>. An account pays <b>${pct(r)} p.a.</b>, compounded yearly. How much must ${N} invest now?`,
        PA("", "", P, `Forwards, each year is ${X} ${mS(m)}. Backwards is ${DV} ${mS(m)}: ${eqA(`${$c(X$)} ${DV} ${pw(m, T)}`, P)}.`, { ansLab:"Invest", work:2 })); }
    if(k === "T" || k === "T2"){
      const dbl = k === "T2", r = pick(dbl ? [5, 6, 8, 10, 12, 7, 9] : [10, 8, 5, 6, 12]), P = 100 * pick([1000, 2000, 4000, 5000, 10000]), m = 1 + r / 100;
      let Xc; if(dbl) Xc = 2 * P; else { const want = R(4, 8); Xc = Math.ceil(P * Math.pow(m, want - 1) / (P / 10) + .01) * (P / 10); }
      let t = 0; while(P * Math.pow(m, t) < Xc - 1e-6) t++;
      return { full:true, pc:2, text:`${N} invests <b>${$c(P)}</b> at <b>${pct(r)} p.a.</b>, compounded yearly, and wants it to ${dbl ? "<b>double</b>" : `reach <b>${$c(Xc)}</b>`}.`, parts:withLabs([
        PT("", "Try some numbers of years with your calculator. Record each try.", `${t - 1} years: ${$c(P * Math.pow(m, t - 1))}; ${t} years: ${$c(P * Math.pow(m, t))}`, `${eqA(`${$c(P)} ${X} ${pw(m, t - 1)}`, P * Math.pow(m, t - 1))} (not yet); ${eqA(`${$c(P)} ${X} ${pw(m, t)}`, P * Math.pow(m, t))}.`, { lines:3 }),
        PN("", `After how many whole years has it first ${dbl ? "doubled" : `reached ${$c(Xc)}`}?`, t, "years", dbl ? `Simple interest would take ${fh(Math.round(100 / r * 10) / 10)} years; compounding gets there sooner.` : `It passes ${$c(Xc)} during year ${t}.`, { work:0 }) ]) }; }
    /* the rate, by trying three */
    const n = nums("mild", { rates:[4, 5, 6, 7, 8, 9], T:[4, 5, 6], P:[2000, 4000, 5000, 8000, 10000] }), opts3 = [n.r - 1, n.r, n.r + 1];
    return { full:true, pc:2, text:`${N} invested <b>${$c(n.P)}</b>, compounded yearly. After <b>${n.T} years</b> it was worth <b>${$c(n.A)}</b>. The rate was ${pct(opts3[0])}, ${pct(opts3[1])} or ${pct(opts3[2])} p.a.`, parts:withLabs([
      PT("", "Test each rate with your calculator. Record each try.", opts3.map(r => `${pct(r)}: ${$c(n.P * Math.pow(1 + r / 100, n.n))}`).join("; "), opts3.map(r => eqA(`${$c(n.P)} ${X} ${pw(1 + r / 100, n.n)}`, n.P * Math.pow(1 + r / 100, n.n))).join("; ") + ".", { lines:3 }),
      PR("", "Which rate was it?", n.r, `Only ${pct(n.r)} gives ${$c(n.A)}.`, { work:0 }) ]) };
  }

  /* =====================================================================
     I  SPOT THE MISTAKE
     ===================================================================== */
  const MKINDS = [["simple", 0], ["oneYear", 0], ["timesN", 1], ["mult16", 1], ["depPlus", 2], ["depStraight", 2], ["period", 2], ["periodN", 3], ["overall", 3], ["undo", 3]];
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  function qMistake(L, i, o, used){
    const N = person(used), lv = LVI[L];
    const pool = MKINDS.filter(m => m[1] <= lv).map(m => m[0]), fresh = MKINDS.filter(m => m[1] === lv).map(m => m[0]);
    if(!used.mk || !used.mk.length) used.mk = shuffle(pool);
    let k = i % 2 === 0 && fresh.length ? pick(fresh) : used.mk.pop();
    if(used.has("mk:" + k)){ const alt = pool.find(x => !used.has("mk:" + x)); if(alt) k = alt; }
    used.add("mk:" + k);
    let intro, work, fix, right;
    if(k === "simple" || k === "oneYear" || k === "timesN" || k === "mult16"){
      const n = nums("sweet", { T:[3], tidy:3, rates:k === "mult16" ? [5, 4] : [10, 20, 5] });
      intro = `${invS(N, n)} for <b>${n.T} years</b>. ${N} wrote:`;
      if(k === "simple"){ work = `${pct(n.r)} of ${$c(n.P)} = ${$c(n.I1)}<br>${n.n} ${X} ${$c(n.I1)} = ${$c(n.n * n.I1)}<br>Amount = ${$c(n.P + n.n * n.I1)}`;
        fix = `That is simple interest: the same ${$c(n.I1)} every year. Compound interest is ${pct(n.r)} of the new amount each year.`; }
      else if(k === "oneYear"){ work = `${$c(n.P)} ${X} ${mS(n.m)} = ${$c(at(n, 1))}<br>Amount = ${$c(at(n, 1))}`;
        fix = `That is the amount after 1 year. Multiply by ${mS(n.m)} for each of the ${n.n} years.`; }
      else if(k === "timesN"){ work = `Each year is ${X} ${mS(n.m)}<br>${$c(n.P)} ${X} ${mS(n.m)} ${X} ${n.n} = ${$c(n.P * n.m * n.n)}`;
        fix = `${X} ${mS(n.m)}, ${n.n} times, is ${X} ${pw(n.m, n.n)}, not ${X} ${mS(n.m)} ${X} ${n.n}.`; }
      else { const bad = 1 + n.r / 10; work = `Add ${pct(n.r)} each year, so multiply by ${mS(bad)}<br>${$c(n.P)} ${X} ${pw(bad, n.n)} = ${$c(n.P * Math.pow(bad, n.n))}`;
        fix = `${pct(n.r)} is ${dc(n.r)}, so the multiplier is ${mS(n.m)}, not ${mS(bad)}.`; }
      right = PA("", "Find the correct final amount.", n.A, eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A));
    } else if(k === "depPlus" || k === "depStraight"){
      const n = nums("mild", { dep:true, T:[3, 4], tidy:3, rates:[10, 20, 15] });
      intro = `${depS(N, n)}. For its value after <b>${n.T} years</b>, ${N} wrote:`;
      if(k === "depPlus"){ work = `${$c(n.P)} ${X} ${pw(1 + n.r / 100, n.n)} = ${$c(n.P * Math.pow(1 + n.r / 100, n.n))}`;
        fix = `${X} ${mS(1 + n.r / 100)} adds ${pct(n.r)}. Losing ${pct(n.r)} keeps ${pct(100 - n.r)}: multiply by ${mS(n.m)}.`; }
      else { work = `${pct(n.r)} of ${$c(n.P)} = ${$c(n.I1)}<br>${n.n} ${X} ${$c(n.I1)} = ${$c(n.n * n.I1)}<br>Value = ${$c(n.P - n.n * n.I1)}`;
        fix = `It loses ${pct(n.r)} of what it is worth NOW, so each year's loss is smaller than the one before.`; }
      right = PA("", "Find the correct value.", n.A, eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A));
    } else if(k === "period" || k === "periodN"){
      const per = pick(["quarter", "month", "half"]), n = nums("mild", { per, T:[2, 3], rates:PER_R[per].filter(r => r % 1 === 0) }), u = UNIT[per];
      const bad = k === "period" ? n.P * Math.pow(1 + n.r / 100, n.n) : n.P * Math.pow(n.m, n.T);
      intro = `${invS(N, n)} for <b>${tW(n.T)}</b>. ${N} wrote:`;
      work = k === "period" ? `${tW(n.T)} is ${n.n} ${u}s<br>${$c(n.P)} ${X} ${pw(1 + n.r / 100, n.n)} ≈ ${$c(bad)}` : `${pct(n.r)} ${DV} ${n.ppy} = ${pct(n.rp)} each ${u}<br>${$c(n.P)} ${X} ${pw(n.m, n.T)} ≈ ${$c(bad)}`;
      fix = k === "period" ? `${pct(n.r)} is the rate for a whole year. Each ${u} earns ${pct(n.r)} ${DV} ${n.ppy} = ${pct(n.rp)}.` : `The rate is right, but ${tW(n.T)} is ${n.n} ${u}s, so the power is ${n.n}.`;
      right = PA("", "Find the correct final amount.", n.A, whyA(n));
    } else if(k === "overall"){
      const r = pick([10, 20]), m = 1 + r / 100, tot = Math.round((Math.pow(m, 3) - 1) * 1e4) / 100;
      intro = `A house price grows by <b>${pct(r)} every year</b> for <b>3 years</b>. ${N} wrote:`;
      work = `${pct(r)} + ${pct(r)} + ${pct(r)} = ${pct(3 * r)}<br>“It has grown by ${pct(3 * r)} altogether.”`;
      fix = `Each year's ${pct(r)} is ${pct(r)} of a bigger price, so the percentages cannot simply be added.`;
      right = PP("", "Find the correct overall percentage increase.", tot, `${eq(pw(m, 3), mS(Math.pow(m, 3)))}, which is ${pct(Math.pow(m, 3) * 100)} of the start: ${eq(`${pct(Math.pow(m, 3) * 100)} ${MINUS} 100%`, pct(tot))}.`);
    } else {
      const n = nums("sweet", { T:[1], rates:[10, 20, 25] }), back = n.A * (1 - n.r / 100);
      intro = `After one year at <b>${pct(n.r)} p.a.</b> an account holds <b>${$c(n.A)}</b>. To find what it started with, ${N} wrote:`;
      work = `${pct(n.r)} of ${$c(n.A)} = ${$c(n.A * n.r / 100)}<br>${$c(n.A)} ${MINUS} ${$c(n.A * n.r / 100)} = ${$c(back)}`;
      fix = `The ${pct(n.r)} was ${pct(n.r)} of the START, not of ${$c(n.A)}. To undo ${X} ${mS(n.m)}, divide by ${mS(n.m)}.`;
      right = P$("", "Find the correct starting amount.", n.P, eq(`${$c(n.A)} ${DV} ${mS(n.m)}`, $c(n.P)));
    }
    return { full:true, pc:2, said:{ intro, work }, mk:k, parts:withLabs([ PT("", "What went wrong?", fix, "", { lines:2 }), right ]) };
  }

  /* =====================================================================
     J  COMPARE OFFERS, AND OTHER THINGS THAT GROW — the same multiplier idea
     ===================================================================== */
  function qContext(L, i, o, used){
    const N = person(used);
    if((L === "medium" || L === "spicy") && i % 2 === 0){
      for(let t = 0; t < 100; t++){
        const RB = pick([6, 4.8, 7.2, 3.6, 8.4, 9, 12]), T = R(2, 5), P = 100 * pick([5000, 8000, 10000, 20000, 40000]), RA = +(RB + pick([.1, .2, .3, .4])).toFixed(2);
        const a = nums("mild", { P:[P / 100], rates:[RA], T:[T] }), b = nums("mild", { per:"month", P:[P / 100], rates:[RB], T:[T] }), d = Math.round(a.A) - Math.round(b.A);
        if(Math.abs(d) < 100 || a.bad || b.bad) continue;
        return { full:true, pc:3, text:`${N} has <b>${$c(P)}</b> to invest for <b>${T} years</b>. Offer A pays <b>${pct(RA)} p.a.</b> compounded yearly. Offer B pays <b>${pct(RB)} p.a.</b> compounded monthly.`, parts:withLabs([
          PA("", "Find the final amount with Offer A.", a.A, eqA(`${$c(P)} ${X} ${pw(a.m, a.n)}`, a.A)),
          PA("", "Find the final amount with Offer B.", b.A, whyA(b)),
          PT("", "Which offer is better, and by how much?", `Offer ${d > 0 ? "A" : "B"}, by ${$c(Math.abs(d))}`, eq(`${$c(Math.max(a.A, b.A))} ${MINUS} ${$c(Math.min(a.A, b.A))}`, $c(Math.abs(d))) + `. The higher rate does not always win: compounding more often adds interest sooner.`, { lines:1 }) ]) };
      }
    }
    const kinds = L === "sweet" || L === "mild" ? ["pop", "price"] : ["pop", "price", "decay"], k = kinds[i % kinds.length];
    if(k === "pop"){ const P = 1000 * pick([8, 12, 15, 20, 24, 30, 45, 60]), r = pick(L === "sweet" ? [10, 5] : [2, 3, 4, 5, 2.5, 1.5]), T = L === "sweet" ? 2 : R(3, L === "mild" ? 5 : 10), m = 1 + r / 100, A = Math.round(P * Math.pow(m, T));
      return one(`A town has <b>${P.toLocaleString("en-AU")} people</b>. Its population grows by <b>${pct(r)} every year</b>. How many people will it have after <b>${T} years</b>? (nearest whole person)`,
        PN("", "", A, "people", `Each year is ${X} ${mS(m)}: ${eqn(`${P} ${X} ${pw(m, T)} ≈ ${A}`)}.`, { ans:`${A.toLocaleString("en-AU")} people`, ansLab:"", work:2 })); }
    if(k === "price"){ const P = 100 * pick([4, 5, 8, 20, 60, 120, 250, 2]), r = pick(L === "sweet" ? [10, 5] : [3, 4, 5, 2.5, 6]), T = L === "sweet" ? 2 : R(3, 10), m = 1 + r / 100, A = P * Math.pow(m, T);
      if(halfC(A)) return qContext(L, i + 3, o, used);
      return one(`A weekly shop costs <b>${$c(P)}</b> today. Prices rise by <b>${pct(r)} every year</b> (inflation). What will the same shop cost in <b>${T} years</b>?`,
        PA("", "", A, `Each year is ${X} ${mS(m)}: ${eqA(`${$c(P)} ${X} ${pw(m, T)}`, A)}.`, { ansLab:"Cost =", work:2 })); }
    const P = pick([200, 400, 500, 800, 1000]), r = pick([10, 20, 25, 50]), T = R(3, 6), m = 1 - r / 100, A = Math.round(P * Math.pow(m, T) * 10) / 10;
    return one(`A medicine's level in the blood falls by <b>${pct(r)} every hour</b>. It starts at <b>${P} mg</b>. How much is left after <b>${T} hours</b>? (1 decimal place)`,
      PN("", "", A, "mg", `Each hour is ${X} ${mS(m)}: ${eqn(`${P} ${X} ${pw(m, T)} ≈ ${A}`)}.`, { ans:`${A} mg`, ansLab:"", work:2 }));
  }

  /* =====================================================================
     K  FLUENCY — bare calculations
     ===================================================================== */
  const FKINDS = ["inc", "dec", "rate", "next", "two", "pow", "per", "amt", "back"];
  function qFluency(L, i, o, used){
    if(!used.fk || !used.fk.length) used.fk = shuffle(FKINDS);
    const k = used.fk.pop(), lv = L === "spicy" ? "medium" : L;
    const F = (expr, v, kind, why, ans) => ({ expr, val:v, vk:kind, ans:ans || (kind === "$" ? ansC(v) : mS(v)), why });
    const rr = () => pick(lv === "sweet" ? [10, 20, 5, 4, 25, 50] : lv === "mild" ? [6, 8, 12, 15, 2.5, 3, 7.5] : [4.5, 6.5, 12.5, 3.75, 9.25, 1.5, 17.5]);
    if(k === "inc"){ const r = rr(); return F(`Increase by ${pct(r)}: multiply by`, 1 + r / 100, "n", eq(`100% + ${pct(r)}`, pct(100 + r))); }
    if(k === "dec"){ const r = rr(); return F(`Decrease by ${pct(r)}: multiply by`, 1 - r / 100, "n", eq(`100% ${MINUS} ${pct(r)}`, pct(100 - r))); }
    if(k === "rate"){ const r = rr(), up = Math.random() < .6, m = 1 + (up ? r : -r) / 100; return F(`${X} ${mS(m)} is ${up ? "an increase" : "a decrease"} of`, r, "n", `${mS(m)} is ${pct(m * 100)}.`, pct(r)); }
    if(k === "next"){ const n = nums("sweet", { T:[1] }); return F(`${$c(n.P)} increased by ${pct(n.r)}`, n.A, "$", eq(`${$c(n.P)} ${X} ${mS(n.m)}`, $c(n.A))); }
    if(k === "two"){ const n = nums("sweet", { T:[2], tidy:2 }); return F(`${$c(n.P)} at ${pct(n.r)} p.a., compounded yearly, after 2 years`, n.A, "$", eqA(`${$c(n.P)} ${X} ${pw(n.m, 2)}`, n.A)); }
    if(k === "pow"){ const r = pick([10, 20, 5, 50]), n = pick([2, 3]), m = 1 + r / 100, v = Math.round(Math.pow(m, n) * 1e6) / 1e6; return F(pw(m, n), v, "n", `${Array(n).fill(mS(m)).join(` ${X} `)}.`); }
    if(k === "per"){ const per = pick(["quarter", "month", "half"]), r = pick(PER_R[per]), rp = Math.round(r / PPY[per] * 1e9) / 1e9; return F(`${pct(r)} p.a. compounded ${PERW[per]}: rate each ${UNIT[per]}`, rp, "n", eq(`${pct(r)} ${DV} ${PPY[per]}`, pct(rp)), pct(rp)); }
    if(k === "amt"){ const n = nums(lv === "sweet" ? "mild" : lv); return F(`${$c(n.P)} at ${pct(n.r)} p.a., compounded yearly, after ${n.T} years`, n.A, "$", eqA(`${$c(n.P)} ${X} ${pw(n.m, n.n)}`, n.A)); }
    const n = nums("sweet", { T:[1], rates:[10, 20, 25, 5] }); return F(`${$c(n.A)} ${DV} ${mS(n.m)}`, n.P, "$", `Undoes an increase of ${pct(n.r)}.`);
  }
