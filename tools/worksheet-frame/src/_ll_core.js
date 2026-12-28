  /* =====================================================================
     LEAVE LOADING — WORKSHEET CREATOR: the question bank (2026-12-07).
     MA5-FIN-C-01, built beside the teaching tool
     (interactive-tools/stage-5/number/leave-loading/) and its Student Quiz.
     Money is kept in CENTS throughout; rates are percent.

     The tool's idea runs through the paper: annual leave is paid at the
     normal rate, and the LOADING is a percentage (usually 17.5%) of that
     normal pay for the weeks of leave, paid on top. So there are always two
     steps: the normal pay for the leave (a count of weeks: 1 week pairs with
     a week's pay), then a percentage of it (the leave pay is 100%). Other
     pay periods are turned into a week first: a fortnight ÷ 2, an hourly
     rate × the hours in a week, a salary ÷ 52. The loading is paid once, on
     top of the salary — the weeks of leave are already part of the 52.

     Every key reason is written as checkable equations (eq()/eqm()); the
     automated check re-evaluates every one of them.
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
  const nf = n => (Math.round(n * 1000) / 1000).toLocaleString("en-AU");     /* a count, with thousands separators */
  const pct = p => String(Math.round(p * 1000) / 1000) + "%";
  const dc = r => String(+(r / 100).toFixed(6));                /* 6% as 0.06 */
  const eqn = s => `<span class="eqn">${s}</span>`;
  const eq = (...p) => eqn(p.join(" = "));
  const eqa = (lhs, v) => { const r = Math.round(v * 1000) / 1000; return eqn(`${lhs} ${Math.abs(r - v) > 1e-9 ? "≈" : "="} ${fh(r)}`); };   /* a count that may not divide exactly */
  const eqm = (lhs, c) => eqn(`${lhs} ${fc(c) ? "≈" : "="} ${$c(c)}`);    /* money: ≈ when it rounds to the cent */
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const U = (n, u) => `${nf(n)} ${n === 1 ? u.one : u.many}`;
  const UN = (one, many) => ({ one, many:many || one + "s" });

  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas",
    "Grace", "Mateo", "Sienna", "Hassan", "Olivia", "Jun", "Aisha", "Ben", "Mei", "Cooper", "Ana", "Billy", "Sana", "Finn", "Leila", "Marco", "Ivy", "Raj"];
  function person(used){
    if(!used.names || !used.names.length) used.names = shuffle(NAMES);
    return used.names.pop();
  }
  /* weekly pay ranges, in dollars, by job */
  const JOBS = [
    { job:"works as a nurse", lo:1500, hi:2200 }, { job:"works as a chef", lo:1100, hi:1600 }, { job:"is an electrician", lo:1600, hi:2400 },
    { job:"works as a receptionist", lo:900, hi:1300 }, { job:"is an accountant", lo:1700, hi:2600 }, { job:"works in retail", lo:800, hi:1200 },
    { job:"is a mechanic", lo:1200, hi:1800 }, { job:"works in aged care", lo:950, hi:1400 }, { job:"is a lab technician", lo:1300, hi:1800 },
    { job:"is a graphic designer", lo:1400, hi:2000 }, { job:"is a plumber", lo:1500, hi:2300 }, { job:"works as a teacher's aide", lo:1000, hi:1400 }
  ];
  const RATES = [17.5, 17.5, 15, 20, 22.5, 12.5];
  /* a week's pay in cents: Sweet a multiple of $40 (so 10%, 5% and 2.5% of any number of weeks are whole dollars), Mild $10, Medium whole dollars, Spicy cents */
  function wkPay(L, j){
    j = j || pick(JOBS);
    if(L === "sweet") return { j, wk:4000 * R(Math.ceil(j.lo / 40), Math.floor(j.hi / 40)) };
    if(L === "mild") return { j, wk:1000 * R(j.lo / 10, j.hi / 10) };
    if(L === "medium") return { j, wk:100 * R(j.lo, j.hi) };
    return { j, wk:100 * R(j.lo, j.hi) + pick([0, 5, 20, 25, 40, 50, 60, 75, 80]) };
  }
  /* an hourly rate for a 38-hour week: Mild in 50c steps, Medium/Spicy in 5c steps */
  function hrPay(L, j){
    j = j || pick(JOBS);
    const lo = j.lo / 38, hi = j.hi / 38;
    if(L === "sweet" || L === "mild") return { j, rate:50 * R(Math.ceil(lo * 2), Math.floor(hi * 2)), hrs:38 };
    return { j, rate:5 * R(Math.ceil(lo * 20), Math.floor(hi * 20)), hrs:38 };
  }
  const leaveW = (L, o) => o && o.W ? o.W : L === "sweet" ? 4 : L === "mild" ? pick([2, 3, 4, 4, 5]) : pick([3, 4, 4, 5, 6]);
  const wks = W => `${fh(W)} ${W === 1 ? "week" : "weeks"}`;
  const ldS = r => `a leave loading of <b>${pct(r)}</b>`;

  /* one percentage from 10%, 5% and 2.5% (the teaching tool's percent line) */
  function benchLL(P, r){
    const v = p => $c(P * p / 100);
    const a = Math.floor(r / 10 + 1e-9), rem = Math.round((r - 10 * a) * 1000) / 1000;
    const need5 = rem >= 5 - 1e-9, need25 = Math.abs(rem - 2.5) < 1e-9 || Math.abs(rem - 7.5) < 1e-9;
    if(![0, 2.5, 5, 7.5].includes(rem) || fc(P / 10) || ((need5 || need25) && fc(P / 20)) || (need25 && fc(P / 40)))
      return `${eqm(`${dc(r)} ${X} ${$c(P)}`, P * r / 100)}.`;
    const out = [`10%: ${eq(`${$c(P)} ${DV} 10`, v(10))}`];
    if(need5 || need25) out.push(`5% is half of 10%: ${eq(`${v(10)} ${DV} 2`, v(5))}`);
    if(need25) out.push(`2.5% is half of 5%: ${eq(`${v(5)} ${DV} 2`, v(2.5))}`);
    const terms = [];
    if(a === 1) terms.push(v(10)); else if(a > 1) terms.push(`${a} ${X} ${v(10)}`);
    if(need5) terms.push(v(5));
    if(need25) terms.push(v(2.5));
    if(terms.length > 1 || a > 1) out.push(`${pct(r)}: ${eq(terms.join(" + "), v(r))}`);
    return out.join("; ") + ".";
  }
  const pcOf = (o, P, r) => o.pc === "dec" ? `${eqm(`${dc(r)} ${X} ${$c(P)}`, P * r / 100)}.` : benchLL(P, r);
  const leaveWhy = (W, wk) => eq(`${fh(W)} ${X} ${$c(wk)}`, $c(W * wk));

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
  const COL = { pay:"#1d4ed8", hrs:"#0f766e", wk:"#475569", pct:"#b45309", hol:"#b45309", key:"#15803d", tick:"#111827", guide:"#cbd5e1" };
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
        const words = lab.blank ? lab.ans : lab, on = three && ri === 1 && (key || !lab.blank) ? `<rect x="${n2(xs[i] - String(words).length * 3.3 * .31 - .8)}" y="${n2(y - 2.4)}" width="${n2(String(words).length * 3.3 * .62 + 1.6)}" height="4.8" fill="#fff"/>` : "";      /* a word on the line has a white patch behind it */
        if(lab.blank){
          if(key) g += on + T(xs[i], y, esc(lab.ans), COL.key, 3.3, 800);
          else g += `<rect x="${n2(xs[i] - 8.5)}" y="${n2(y - 2.9)}" width="17" height="5.8" rx="1" fill="#fff" stroke="#111827" stroke-width="0.35"/>`;
        } else g += on + T(xs[i], y, esc(lab), cOf(r.c), 3.3, 700);
      });
    });
    if(!scaled) g += three ? T(x1 + 3, H - 1.3, "not to scale", "#94a3b8", 2.2, 800, "end") : T(2, y0, "not to scale", "#94a3b8", 2.2, 800, "start");
    return `<svg class="nl" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm" font-family="Inter, Arial, sans-serif">${g}</svg>`;
  }
  const twoLines = (a, b, c1, c2) => (op, key, w) => `<div class="nl2"><div class="nlCap c1">1&nbsp; ${c1}</div>${nlSVG(a, op, key, w)}<div class="nlCap c2">2&nbsp; ${c2}</div>${nlSVG(b, op, key, w)}</div>`;

  /* ---------------------------------------------------------- graphs (mm): squares, labelled axes, lines */
  function graphSVG(o, opts, key){
    const cols = Math.round(o.xMax / o.xUnit), rows = Math.round(o.yMax / o.yUnit);
    const padL = 15, padB = 11, padT = 6, padR = 4;
    const s = Math.min((o.wmm - padL - padR) / cols, (o.hmm - padB - padT) / rows);
    const sx = o.free ? (o.wmm - padL - padR) / cols : s, sy = o.free ? Math.min((o.hmm - padB - padT) / rows, sx * 1.6) : s;
    const W = padL + cols * sx + padR, H = padT + rows * sy + padB;
    const X0 = padL, Y0 = padT + rows * sy;
    const xm = v => X0 + v / o.xUnit * sx, ym = v => Y0 - v / o.yUnit * sy;
    const n2 = v => v.toFixed(2), bw = opts.bw;
    let g = "";
    const T = (x, y, str, fill, size, weight, anchor) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size || 2.7)}" fill="${fill}" font-weight="${weight || 700}" text-anchor="${anchor || "middle"}" dominant-baseline="central">${str}</text>`;
    for(let i = 0; i <= cols; i++){ const major = i % (o.xEvery || 1) === 0; g += `<line x1="${n2(X0 + i * sx)}" y1="${n2(padT)}" x2="${n2(X0 + i * sx)}" y2="${n2(Y0)}" stroke="${major ? "#b6c0cc" : "#e2e8f0"}" stroke-width="${major ? .3 : .22}"/>`; }
    for(let j = 0; j <= rows; j++){ const major = j % (o.yEvery || 1) === 0; g += `<line x1="${n2(X0)}" y1="${n2(Y0 - j * sy)}" x2="${n2(X0 + cols * sx)}" y2="${n2(Y0 - j * sy)}" stroke="${major ? "#b6c0cc" : "#e2e8f0"}" stroke-width="${major ? .3 : .22}"/>`; }
    g += `<line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0 + cols * sx + 2)}" y2="${n2(Y0)}" stroke="#111827" stroke-width="0.5"/>`;
    g += `<line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0)}" y2="${n2(padT - 2)}" stroke="#111827" stroke-width="0.5"/>`;
    for(let i = (o.xEvery || 1); i <= cols; i += (o.xEvery || 1)) g += T(X0 + i * sx, Y0 + 2.6, (o.fx || String)(i * o.xUnit), "#111827", 2.5, 700);
    for(let j = (o.yEvery || 1); j <= rows; j += (o.yEvery || 1)) g += T(X0 - 1.2, Y0 - j * sy, (o.fy || String)(j * o.yUnit), "#111827", 2.5, 700, "end");
    g += T(X0 - 1.2, Y0, "0", "#111827", 2.5, 700, "end");
    g += T(X0 + cols * sx / 2, Y0 + 7, o.xName, "#374151", 2.8, 900);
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
  const fk$ = v => v >= 1000 ? "$" + (v / 1000).toLocaleString("en-AU") + "k" : "$" + v.toLocaleString("en-AU");

  /* two or three pairs of lines, each with its own caption */
  const stack = list => (op, key, w) => '<div class="nl2">' + list.map(([o, cap], k) => `<div class="nlCap c${k + 1}">${k + 1}&nbsp; ${cap}</div>${nlSVG(o, op, key, w)}`).join("") + "</div>";
  const RW = [{ name:"PAY", c:"pay" }, { name:"WEEKS", c:"hrs" }], RP = [{ name:"DOLLARS", c:"pay" }, { name:"PERCENT", c:"pct" }], RH = [{ name:"PAY", c:"pay" }, { name:"HOURS", c:"hrs" }];
  /* the percent line for a rate: 10%, 5%, 2.5% as needed, the rate, and 100% (a box, or given) */
  function pctLine(P, r, hundred){
    const a = Math.floor(r / 10 + 1e-9), rem = Math.round((r - 10 * a) * 1000) / 1000, set = new Set([0, 10, r, 100]);
    if(rem >= 5 - 1e-9 || rem === 2.5) set.add(5);
    if(rem === 2.5 || rem === 7.5) set.add(2.5);
    if(a > 1) set.add(20);
    return [...set].sort((x, y) => x - y).map(p => ({ v:p, t:[p === 0 ? "$0" : p === 100 ? (hundred === "given" ? $c(P) : B($c(P))) : B($c(P * p / 100)), p === 0 ? "0" : pct(p)] }));
  }
  const wkLine = (wk, W, give) => [{ v:0, t:["$0", "0"] }, { v:1, t:[give === false ? B($c(wk)) : $c(wk), "1 week"] }, { v:W, t:[B($c(W * wk)), fh(W)] }];

  /* ---------------------------------------------------------- parts */
  const P$ = (lab, ask, c, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"$", ans:ansM(c), why, val:c, vk:"$", work:1 }, o || {});
  const PN = (lab, ask, v, unit, why, o) => Object.assign({ lab, ask, ansLab:"", unit, ans:`${nf(v)} ${unit}`, why, val:v, vk:"n", work:1 }, o || {});
  const PR = (lab, ask, r, why, o) => Object.assign({ lab, ask, ansLab:"", unit:"%", ans:pct(r), why, val:r, vk:"n", work:1 }, o || {});
  const PT = (lab, ask, ans, why, o) => Object.assign({ lab, ask, ansLab:null, lines:2, ans, why, vk:"t", work:0 }, o || {});
  const labs = "abcdefg";
  function withLabs(parts){ if(parts.length > 1) parts.forEach((p, i) => { p.lab = `(${labs[i]})`; }); else parts[0].lab = ""; return parts; }
  const one = (text, part) => ({ text, parts:withLabs([part]) });


  /* =====================================================================
     A  THE LOADING — a percentage of the normal pay for the leave
     ===================================================================== */
  function qLoad(L, i, o, used){
    const N = person(used), { j, wk } = wkPay(L), W = leaveW(L), lv = W * wk;
    if(L === "spicy"){
      const r = pick([20, 22.5, 15, 12.5, 17.5]), W2 = pick([3, 5, 6, 2.5, 3.5]), lv2 = Math.round(W2 * wk), Ld = lv2 * r / 100;
      return { full:true, pc:2, text:`${N} ${j.job} and earns <b>${$c(wk)}</b> a week. ${N} takes <b>${wks(W2)}</b> of annual leave, with ${ldS(r)}.`,
        parts:withLabs([ P$("", "How much leave loading is " + N + " paid?", Ld, `Normal pay for the leave: ${eqm(`${fh(W2)} ${X} ${$c(wk)}`, W2 * wk)}. The loading: ${eqm(`${dc(r)} ${X} ${$c(lv2)}`, Ld)}.`, { work:2 }),
          P$("", "How much loading is that for each week of leave?", wk * r / 100, eqm(`${dc(r)} ${X} ${$c(wk)}`, wk * r / 100)) ]) };
    }
    const Ld = lv * 17.5 / 100, head = `${N} ${j.job} and earns <b>${$c(wk)}</b> a week. ${N} takes <b>${wks(W)}</b> of annual leave, with ${ldS(17.5)}.`;
    if(L === "sweet"){
      if(o.pc === "dec") return { full:true, pc:3, text:head, parts:withLabs([
        P$("", "What is the normal pay for the leave?", lv, leaveWhy(W, wk)),
        PN("", "Write 17.5% as a decimal.", .175, "", eq(`17.5 ${DV} 100`, "0.175"), { ans:"0.175", unit:"" }),
        P$("", "Find the leave loading.", Ld, eqm(`0.175 ${X} ${$c(lv)}`, Ld)) ]) };
      return { full:true, pc:3, text:head, parts:withLabs([
        P$("", "What is the normal pay for the leave?", lv, leaveWhy(W, wk)),
        PT("", "Find 10%, 5% and 2.5% of it.", `10% → ${$c(lv / 10)}; 5% → ${$c(lv / 20)}; 2.5% → ${$c(lv / 40)}`, `${eq(`${$c(lv)} ${DV} 10`, $c(lv / 10))}; ${eq(`${$c(lv / 10)} ${DV} 2`, $c(lv / 20))}; ${eq(`${$c(lv / 20)} ${DV} 2`, $c(lv / 40))}.`, { lines:1 }),
        P$("", "Find the leave loading: 17.5% = 10% + 5% + 2.5%.", Ld, eq(`${$c(lv / 10)} + ${$c(lv / 20)} + ${$c(lv / 40)}`, $c(Ld))) ]) };
    }
    if(L === "mild") return { full:true, pc:2, text:head, parts:withLabs([
      P$("", "What is the normal pay for the leave?", lv, leaveWhy(W, wk)),
      P$("", "How much leave loading is " + N + " paid?", Ld, pcOf(o, lv, 17.5)) ]) };
    return one(`${head} How much leave loading is ${N} paid?`, P$("", "", Ld, `Normal pay for the leave: ${eqm(`${W} ${X} ${$c(wk)}`, lv)}. The loading: ${eqm(`0.175 ${X} ${$c(lv)}`, Ld)}.`, { ansLab:"Loading =", work:2 }));
  }

  /* =====================================================================
     B  THE NUMBER LINES — weeks, then percent (the teaching tool's lines)
     ===================================================================== */
  function qLines(L, i, o, used){
    const N = person(used);
    if(L === "sweet" || L === "mild"){
      const fort = L === "mild" && i % 2 === 1, { j, wk } = wkPay("sweet"), W = fort ? pick([3, 4, 5]) : L === "sweet" ? 4 : pick([2, 3, 5]), lv = W * wk, Ld = lv * .175;
      const m1 = fort ? [{ v:0, t:["$0", "0"] }, { v:1, t:[B($c(wk)), "1 week"] }, { v:2, t:[$c(2 * wk), "2"] }, { v:W, t:[B($c(lv)), String(W)] }] : wkLine(wk, W);
      const pay = fort ? `<b>${$c(2 * wk)}</b> a fortnight` : `<b>${$c(wk)}</b> a week`;
      return { full:true, pc:2, text:`${N} ${j.job} and earns ${pay}. ${N} takes <b>${wks(W)}</b> of annual leave with ${ldS(17.5)}.`,
        fig:stack([[{ rows:RW, marks:m1, w:172, vmax:Math.max(W, 2) + .4 }, fort ? "The normal pay for the leave: a fortnight is 2 weeks" : "The normal pay for the leave"], [{ rows:RP, marks:pctLine(lv, 17.5), w:172 }, "The loading: the leave pay is 100%"]]),
        parts:withLabs([ P$("", "Fill in the first line. What is the normal pay for the leave?", lv, (fort ? eq(`${$c(2 * wk)} ${DV} 2`, $c(wk)) + "; " : "") + leaveWhy(W, wk) + ".", { work:0 }),
          P$("", "Carry it to 100% on the second line and fill it in. What is the loading?", Ld, benchLL(lv, 17.5), { work:0 }) ]) };
    }
    if(L === "medium"){
      const { j, rate, hrs } = hrPay("mild"), wk = rate * hrs, W = pick([3, 4, 5]), lv = W * wk, Ld = lv * .175;
      const m1 = [{ v:0, t:["$0", "0"] }, { v:1, t:[$c(rate), "1 hour"] }, { v:10, t:[B($c(10 * rate)), "10"] }, { v:hrs, t:[B($c(wk)), String(hrs)] }];
      return { full:true, pc:3, text:`${N} ${j.job} and earns <b>${$c(rate)}</b> an hour for a <b>${hrs}-hour</b> week. ${N} takes <b>${wks(W)}</b> of annual leave with ${ldS(17.5)}.`,
        fig:stack([[{ rows:RH, marks:m1, w:172 }, "A week's pay"], [{ rows:RW, marks:wkLine(wk, W, false), w:172, vmax:W + .4 }, "The normal pay for the leave"]]),
        parts:withLabs([ P$("", "What is a week's pay?", wk, `${eq(`10 ${X} ${$c(rate)}`, $c(10 * rate))}; ${eq(`${hrs} ${X} ${$c(rate)}`, $c(wk))}.`, { work:0 }),
          P$("", "Carry it across. What is the normal pay for the leave?", lv, leaveWhy(W, wk) + ".", { work:0 }),
          P$("", "What is the 17.5% loading?", Ld, eqm(`0.175 ${X} ${$c(lv)}`, Ld)) ]) };
    }
    /* spicy: a salary is 52 weeks of pay; then any rate */
    const { j, wk } = wkPay("mild"), sal = 52 * wk, W = pick([3, 4, 5]), lv = W * wk, r = pick([17.5, 20, 22.5, 15]), Ld = lv * r / 100;
    const m1 = [{ v:0, t:["$0", "0"] }, { v:1, t:[B($c(wk)), "1 week"] }, { v:W, t:[B($c(lv)), String(W)] }, { v:52, t:[$c(sal), "52"] }];
    return { full:true, pc:3, text:`${N} ${j.job} on a salary of <b>${$c(sal)}</b> a year. ${N} takes <b>${wks(W)}</b> of annual leave with ${ldS(r)}.`,
      fig:stack([[{ rows:RW, marks:m1, w:172, minGap:12 }, "A year is 52 weeks of pay"], [{ rows:RP, marks:pctLine(lv, r), w:172 }, "The loading: the leave pay is 100%"]]),
      parts:withLabs([ P$("", "What is a week's pay?", wk, eq(`${$c(sal)} ${DV} 52`, $c(wk)) + ".", { work:0 }),
        P$("", "What is the normal pay for the leave?", lv, leaveWhy(W, wk) + ".", { work:0 }),
        P$("", `Fill in the second line. What is the ${pct(r)} loading?`, Ld, benchLL(lv, r), { work:0 }) ]) };
  }

  /* =====================================================================
     C  HOLIDAY PAY — the normal pay for the leave, with the loading on top
     ===================================================================== */
  function qHol(L, i, o, used){
    const N = person(used);
    if(L === "spicy"){
      const { j, rate, hrs } = hrPay("medium"), r = pick([17.5, 20, 22.5]), W = pick([3, 5, 2.5, 3.5]), wk = rate * hrs, lv = W * wk, Ld = lv * r / 100, H = lv + Ld, m = dc(100 + r);
      return { full:true, pc:2, text:`${N} ${j.job} and earns <b>${$c(rate)}</b> an hour for a <b>${hrs}-hour</b> week. ${N} takes <b>${wks(W)}</b> of annual leave, with ${ldS(r)}.`,
        parts:withLabs([ P$("", `Find ${N}'s total holiday pay in one line of working.`, H, `${eq(`${hrs} ${X} ${$c(rate)}`, $c(wk))} a week; ${eqm(`${m} ${X} ${fh(W)} ${X} ${$c(wk)}`, H)}.`, { work:2 }),
          P$("", "How much more is that than the pay for working those weeks?", Ld, eqm(`${dc(r)} ${X} ${$c(lv)}`, Ld)) ]) };
    }
    const { j, wk } = wkPay(L), W = leaveW(L), lv = W * wk, Ld = lv * .175, H = lv + Ld;
    const head = `${N} ${j.job} and earns <b>${$c(wk)}</b> a week. ${N} takes <b>${wks(W)}</b> of annual leave, with ${ldS(17.5)}.`;
    if(L === "sweet") return { full:true, pc:3, text:head, parts:withLabs([
      P$("", "What is the normal pay for the leave?", lv, leaveWhy(W, wk)),
      P$("", "Find the leave loading.", Ld, pcOf(o, lv, 17.5)),
      P$("", `What is ${N}'s total holiday pay?`, H, eq(`${$c(lv)} + ${$c(Ld)}`, $c(H))) ]) };
    if(L === "mild") return { full:true, pc:3, text:head, parts:withLabs([
      P$("", "Find the leave loading.", Ld, `${leaveWhy(W, wk)}; ${pcOf(o, lv, 17.5)}`),
      P$("", `What is ${N}'s total holiday pay?`, H, eq(`${$c(lv)} + ${$c(Ld)}`, $c(H))),
      P$("", "How much is that for each week of leave?", H / W, eqm(`${$c(H)} ${DV} ${W}`, H / W)) ]) };
    return { full:true, pc:2, text:head, parts:withLabs([
      PN("", "The holiday pay is 100% + 17.5% of the normal pay. Write that as a decimal.", 1.175, "", eq("100% + 17.5%", "117.5%", "1.175"), { ans:"1.175", unit:"" }),
      P$("", `Find ${N}'s total holiday pay in one step.`, H, `${leaveWhy(W, wk)}; ${eqm(`1.175 ${X} ${$c(lv)}`, H)}.`) ]) };
  }

  /* =====================================================================
     D  PAY PERIODS — a week's pay first
     ===================================================================== */
  function qPer(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const { j, wk } = wkPay("sweet"), W = 4, lv = W * wk, Ld = lv * .175;
      return { full:true, pc:3, text:`${N} ${j.job} and is paid <b>${$c(2 * wk)}</b> a fortnight. ${N} takes <b>4 weeks</b> of annual leave with ${ldS(17.5)}.`,
        parts:withLabs([ P$("", "What is a week's pay?", wk, eq(`${$c(2 * wk)} ${DV} 2`, $c(wk))),
          P$("", "What is the normal pay for the leave?", lv, leaveWhy(W, wk)),
          P$("", "Find the leave loading.", Ld, pcOf(o, lv, 17.5)) ]) };
    }
    if(L === "mild"){
      const { j, rate, hrs } = hrPay("mild"), wk = rate * hrs, W = leaveW("mild"), lv = W * wk, Ld = lv * .175;
      return { full:true, pc:2, text:`${N} ${j.job} and earns <b>${$c(rate)}</b> an hour for a <b>${hrs}-hour</b> week. ${N} takes <b>${wks(W)}</b> of annual leave with ${ldS(17.5)}.`,
        parts:withLabs([ P$("", "What is a week's pay?", wk, eq(`${hrs} ${X} ${$c(rate)}`, $c(wk))),
          P$("", "Find the leave loading.", Ld, `${eq(`${W} ${X} ${$c(wk)}`, $c(lv))}; ${eqm(`0.175 ${X} ${$c(lv)}`, Ld)}.`) ]) };
    }
    if(L === "medium"){
      const { j, wk } = wkPay("mild"), sal = 52 * wk, lv = 4 * wk, Ld = lv * .175;
      return { full:true, pc:2, text:`${N} ${j.job} on a salary of <b>${$c(sal)}</b> a year, and takes <b>4 weeks</b> of annual leave with ${ldS(17.5)}.`,
        parts:withLabs([ P$("", "What is a week's pay?", wk, `A year is 52 weeks: ${eq(`${$c(sal)} ${DV} 52`, $c(wk))}.`),
          P$("", "Find the leave loading.", Ld, `${leaveWhy(4, wk)}; ${eqm(`0.175 ${X} ${$c(lv)}`, Ld)}.`) ]) };
    }
    /* spicy: a monthly pay, rounded to the nearest cent at each step */
    const { j, wk } = wkPay("medium"), mo = 1000 * Math.round(wk * 52 / 12 / 1000), yr = 12 * mo, wkR = Math.round(yr / 52), lv = 4 * wkR, Ld = lv * .175;
    return { full:true, pc:2, text:`${N} ${j.job} and is paid <b>${$c(mo)}</b> a month. ${N} takes <b>4 weeks</b> of annual leave with ${ldS(17.5)}. Round to the nearest cent at each step.`,
      parts:withLabs([ P$("", "What is a year's pay?", yr, eq(`12 ${X} ${$c(mo)}`, $c(yr))),
        P$("", "What is a week's pay?", wkR, eqm(`${$c(yr)} ${DV} 52`, yr / 52)),
        P$("", "Find the leave loading.", Ld, `${eq(`4 ${X} ${$c(wkR)}`, $c(lv))}; ${eqm(`0.175 ${X} ${$c(lv)}`, Ld)}.`),
        PT("", "Why is a week's pay not the monthly pay ÷ 4?", "A month is a little more than 4 weeks: 52 weeks ÷ 12 months ≈ 4.33 weeks.", eqa("52 ÷ 12", 52 / 12) + ".", { lines:2 }) ]) };
  }

  /* =====================================================================
     E  THE YEAR'S INCOME — the loading is paid once, on top
     ===================================================================== */
  function qYear(L, i, o, used){
    const N = person(used);
    if(L === "sweet" || L === "spicy"){
      const lvl = L === "sweet" ? "sweet" : "medium", { j, wk:w0 } = wkPay(lvl);
      const sal = L === "sweet" ? 52 * w0 : 1000 * Math.round(52 * w0 / 1000) + pick([0, 0, 250, 500]) * 100, wk = Math.round(sal / 52);
      const W = L === "sweet" ? 4 : pick([4, 5]), r = L === "sweet" ? 17.5 : pick([17.5, 17.5, 20]), lv = W * wk, Ld = lv * r / 100, Y = sal + Math.round(Ld);
      const parts = [ P$("", "What is a week's pay?", wk, eqm(`${$c(sal)} ${DV} 52`, sal / 52)),
        P$("", "Find the leave loading.", Ld, L === "sweet" ? `${leaveWhy(W, wk)}; ${pcOf(o, lv, r)}` : `${eq(`${W} ${X} ${$c(wk)}`, $c(lv))}; ${eqm(`${dc(r)} ${X} ${$c(lv)}`, Ld)}.`),
        P$("", `What is ${N}'s income for the year, with the loading?`, Y, `The leave is already part of the 52 weeks: ${eqm(`${$c(sal)} + ${$c(Ld)}`, Y)}.`) ];
      if(L === "spicy") parts.push(PR("", "By what percentage does the loading raise the year's pay? (2 decimal places)", Math.round(Ld / sal * 10000) / 100, `${eqn(`${$c(Ld)} ${DV} ${$c(sal)} ${X} 100 ≈ ${(Math.round(Ld / sal * 10000) / 100).toFixed(2)}`)}%.`));
      return { full:true, pc:L === "sweet" ? 3 : 2, text:`${N} ${j.job} on a salary of <b>${$c(sal)}</b> a year, and takes <b>${wks(W)}</b> of annual leave with ${ldS(r)}.${L === "spicy" ? " Round the week's pay to the nearest cent." : ""}`, parts:withLabs(parts) };
    }
    if(L === "mild"){
      const { j, wk } = wkPay("mild"), lv = 4 * wk, Ld = lv * .175, yr = 52 * wk;
      return { full:true, pc:3, text:`${N} ${j.job} and earns <b>${$c(wk)}</b> a week, every week of the year, including <b>4 weeks</b> of paid annual leave with ${ldS(17.5)}.`,
        parts:withLabs([ P$("", "What is a year's normal pay?", yr, eq(`52 ${X} ${$c(wk)}`, $c(yr))),
          P$("", "Find the leave loading.", Ld, `${leaveWhy(4, wk)}; ${pcOf(o, lv, 17.5)}`),
          P$("", `What is ${N}'s income for the year?`, yr + Ld, eq(`${$c(yr)} + ${$c(Ld)}`, $c(yr + Ld))) ]) };
    }
    const { j, rate, hrs } = hrPay("medium"), wk = rate * hrs, W = pick([4, 5]), lv = W * wk, Ld = lv * .175, yr = 52 * wk, LdR = Math.round(Ld);
    return { full:true, pc:2, text:`${N} ${j.job} and earns <b>${$c(rate)}</b> an hour for a <b>${hrs}-hour</b> week, with <b>${wks(W)}</b> of paid annual leave and ${ldS(17.5)}.`,
      parts:withLabs([ P$("", "What is a week's pay?", wk, eq(`${hrs} ${X} ${$c(rate)}`, $c(wk))),
        P$("", "What is a year's normal pay?", yr, eq(`52 ${X} ${$c(wk)}`, $c(yr))),
        P$("", "Find the leave loading.", Ld, `${eq(`${W} ${X} ${$c(wk)}`, $c(lv))}; ${eqm(`0.175 ${X} ${$c(lv)}`, Ld)}.`),
        P$("", `What is ${N}'s income for the year?`, yr + LdR, eq(`${$c(yr)} + ${$c(LdR)}`, $c(yr + LdR))) ]) };
  }

  /* =====================================================================
     F  OTHER RATES AND WEEKS
     ===================================================================== */
  function qOther(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const { j, wk } = wkPay("sweet"), r = pick([15, 20, 12.5, 22.5]), W = 4, lv = W * wk, Ld = lv * r / 100;
      return { full:true, pc:2, text:`${N} ${j.job} and earns <b>${$c(wk)}</b> a week. ${N}'s job pays ${ldS(r)} on <b>4 weeks</b> of annual leave.`,
        parts:withLabs([ P$("", "What is the normal pay for the leave?", lv, leaveWhy(W, wk)),
          P$("", `Find the ${pct(r)} loading.`, Ld, pcOf(o, lv, r)) ]) };
    }
    if(L === "mild"){
      const { j, wk } = wkPay("mild"), [a, b] = pick([[2, 2], [1, 3], [3, 1]]), La = a * wk * .175, Lb = b * wk * .175;
      return { full:true, pc:2, text:`${N} ${j.job} and earns <b>${$c(wk)}</b> a week, with ${ldS(17.5)}. ${N} takes <b>${wks(a)}</b> of leave in July and <b>${wks(b)}</b> in December.`,
        parts:withLabs([ P$("", "Find the loading for July.", La, `${leaveWhy(a, wk)}; ${eqm(`0.175 ${X} ${$c(a * wk)}`, La)}.`),
          P$("", "Find the loading for December.", Lb, `${leaveWhy(b, wk)}; ${eqm(`0.175 ${X} ${$c(b * wk)}`, Lb)}.`),
          P$("", "What is the total loading for the year?", La + Lb, eqm(`${$c(La)} + ${$c(Lb)}`, La + Lb)),
          PT("", "Would taking all 4 weeks at once change the total loading? Explain.", "No: it is 17.5% of 4 weeks' pay either way.", eqm(`0.175 ${X} 4 ${X} ${$c(wk)}`, La + Lb) + ".", { lines:2 }) ]) };
    }
    if(L === "medium"){
      const { j, wk } = wkPay("medium"), r2 = pick([20, 22.5, 25]), A = 4 * wk * .175, Bv = 5 * wk * r2 / 100;
      return { full:true, pc:3, text:`${N} and Sam both earn <b>${$c(wk)}</b> a week. ${N} works days: <b>4 weeks</b> of leave with ${ldS(17.5)}. Sam works shifts: <b>5 weeks</b> of leave with ${ldS(r2)}.`,
        parts:withLabs([ P$("", `${N}'s loading:`, A, `${leaveWhy(4, wk)}; ${eqm(`0.175 ${X} ${$c(4 * wk)}`, A)}.`),
          P$("", "Sam's loading:", Bv, `${leaveWhy(5, wk)}; ${eqm(`${dc(r2)} ${X} ${$c(5 * wk)}`, Bv)}.`),
          P$("", "How much more is Sam's loading?", Bv - A, eqm(`${$c(Bv)} ${MINUS} ${$c(A)}`, Bv - A)) ]) };
    }
    const { j, wk } = wkPay("spicy"), r = pick([12.5, 22.5, 20, 17.5]), W = pick([2.5, 3.5, 4.5, 1.5]), lv = Math.round(W * wk), Ld = lv * r / 100;
    return { full:true, pc:3, text:`${N} ${j.job} and earns <b>${$c(wk)}</b> a week. ${N} takes <b>${wks(W)}</b> of annual leave, with ${ldS(r)}. Round to the nearest cent at each step.`,
      parts:withLabs([ P$("", "What is the normal pay for the leave?", lv, eqm(`${fh(W)} ${X} ${$c(wk)}`, W * wk)),
        P$("", "Find the leave loading.", Ld, eqm(`${dc(r)} ${X} ${$c(lv)}`, Ld)),
        P$("", "Find the total holiday pay.", lv + Ld, eqm(`${dc(100 + r)} ${X} ${$c(lv)}`, lv + Ld)) ]) };
  }

  /* =====================================================================
     G  A TABLE TO COMPLETE
     ===================================================================== */
  function qTable(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const { j, wk } = wkPay("sweet"), rows = [["Weeks of leave", "Normal pay", "Loading (17.5%)", "Holiday pay"]];
      for(let w = 1; w <= 5; w++) rows.push([String(w), w === 1 ? $c(wk) : B($c(w * wk)), w === 1 ? $c(wk * .175) : B($c(w * wk * .175)), w === 1 ? $c(wk * 1.175) : B($c(w * wk * 1.175))]);
      return { full:true, pc:2, text:`${N} ${j.job} and earns <b>${$c(wk)}</b> a week, with ${ldS(17.5)}. The table shows 1 week of leave.`,
        fig:(op, key) => tableHTML(rows, op, key, "sheet"),
        parts:withLabs([ PT("", "Complete the table.", "", `Each row is that many times the first: e.g. ${eq(`4 ${X} ${$c(wk * .175)}`, $c(4 * wk * .175))}; ${eq(`4 ${X} ${$c(wk * 1.175)}`, $c(4 * wk * 1.175))}.`, { lines:0, ansLab:null }),
          P$("", "How much does each extra week of leave add to the holiday pay?", wk * 1.175, eq(`${$c(wk)} + ${$c(wk * .175)}`, $c(wk * 1.175))) ]) };
    }
    const k = 3, people = [], seen = new Set();
    while(people.length < k){ const nm = person(used); if(!seen.has(nm)){ seen.add(nm); people.push(nm); } }
    if(L === "mild"){
      const rows = [["Name", "Weekly pay", "Weeks", "Normal pay", "Loading", "Holiday pay"]], why = [];
      let tot = 0;
      people.forEach(nm => { const { wk } = wkPay("mild"), W = pick([2, 3, 4, 5]), lv = W * wk, Ld = lv * .175; tot += Ld;
        rows.push([nm, $c(wk), String(W), B($c(lv)), B($c(Ld)), B($c(lv + Ld))]);
        why.push(`${nm}: ${eq(`${W} ${X} ${$c(wk)}`, $c(lv))}, ${eqm(`0.175 ${X} ${$c(lv)}`, Ld)}, ${eqm(`${$c(lv)} + ${$c(Ld)}`, lv + Ld)}`); });
      return { full:true, pc:2, text:`A small business pays ${ldS(17.5)} on annual leave. Three of its staff take leave this summer.`,
        fig:(op, key) => tableHTML(rows, op, key, "sheet"),
        parts:withLabs([ PT("", "Complete the table.", "", why.join("; ") + ".", { lines:0, ansLab:null }),
          P$("", "How much leave loading does the business pay altogether?", tot, `Add the loading column: ${$c(tot)}.`) ]) };
    }
    if(L === "medium"){
      const rows = [["Name", "Pay", "Weekly pay", "Loading on 4 weeks"]], why = [], kinds = shuffle(["fortnight", "hour", "year"]);
      const lds = [];
      let tot = 0;
      people.forEach((nm, q) => {
        const kd = kinds[q]; let payS, wk, w1;
        if(kd === "fortnight"){ wk = wkPay("mild").wk; payS = `${$c(2 * wk)} a fortnight`; w1 = eq(`${$c(2 * wk)} ${DV} 2`, $c(wk)); }
        else if(kd === "hour"){ const h = hrPay("mild"); wk = h.rate * 38; payS = `${$c(h.rate)} an hour, 38 h`; w1 = eq(`38 ${X} ${$c(h.rate)}`, $c(wk)); }
        else { wk = wkPay("mild").wk; payS = `${$c(52 * wk)} a year`; w1 = eq(`${$c(52 * wk)} ${DV} 52`, $c(wk)); }
        const Ld = 4 * wk * .175; tot += Ld;
        rows.push([nm, payS, B($c(wk)), B($c(Ld))]);
        why.push(`${nm}: ${w1}, ${eqm(`0.175 ${X} 4 ${X} ${$c(wk)}`, Ld)}`);
        lds.push([nm, Math.round(Ld)]);
      });
      lds.sort((x, y) => y[1] - x[1]);
      const d = lds[0][1] - lds[2][1];
      return { full:true, pc:2, text:`Three staff are paid in different ways. Each takes <b>4 weeks</b> of leave with ${ldS(17.5)}.`,
        fig:(op, key) => tableHTML(rows, op, key, "jobs"),
        parts:withLabs([ PT("", "Complete the table, to the nearest cent.", "", why.join("; ") + ".", { lines:0, ansLab:null }),
          P$("", "Whose loading is the largest, and how much more is it than the smallest?", d, `${lds[0][0]}: ${eq(`${$c(lds[0][1])} ${MINUS} ${$c(lds[2][1])}`, $c(d))}.`, { ans:`${lds[0][0]}, by ${$c(d)}` }) ]) };
    }
    const rows = [["Name", "Weekly pay", "Weeks", "Rate", "Loading"]], why = [], ld = [];
    people.forEach(nm => { const { wk } = wkPay("spicy"), W = pick([3, 4, 5, 2.5]), r = pick([17.5, 20, 22.5, 15]), Ld = W * wk * r / 100; ld.push(Math.round(Ld));
      rows.push([nm, $c(wk), fh(W), pct(r), B($c(Ld))]);
      why.push(`${nm}: ${eqm(`${dc(r)} ${X} ${fh(W)} ${X} ${$c(wk)}`, Ld)}`); });
    const tot = ld.reduce((a, b) => a + b, 0);
    return { full:true, pc:2, text:`A hospital pays different leave loadings to day and shift workers.`,
      fig:(op, key) => tableHTML(rows, op, key, "sheet"),
      parts:withLabs([ PT("", "Complete the table, to the nearest cent.", "", why.join("; ") + ".", { lines:0, ansLab:null }),
        P$("", "What is the total loading paid to these three?", tot, `Add the loading column: ${$c(tot)}.`) ]) };
  }

  /* =====================================================================
     H  HOLIDAY PAY AS A LINEAR GRAPH — the weekly pay is the gradient
     ===================================================================== */
  const GW = 98, GH = 80;
  function qGraph(L, i, o, used){
    const N = person(used);
    let wk = pick(L === "sweet" ? [600, 800, 1000, 1200] : [800, 1200, 1600, 2000]);
    for(let t = 0; t < 8 && used.has("g:" + wk); t++) wk = pick(L === "sweet" ? [600, 800, 1000, 1200] : [800, 1200, 1600, 2000]);
    used.add("g:" + wk);
    const yU = wk, base = { xMax:6, xUnit:1, xEvery:1, yUnit:yU, yEvery:1, xName:"Weeks of leave", yName:"Pay ($)", fy:fy$, wmm:GW, hmm:GH, free:true };
    if(L === "sweet"){
      const g = Object.assign({}, base, { yMax:6 * wk, lines:[{ pts:[[0, 0], [6, 6 * wk]] }] }), h = pick([2, 3, 5]);
      return { full:true, side:true, text:`The graph shows ${N}'s normal pay for different numbers of weeks of leave.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ P$("", `What is the normal pay for ${h} weeks?`, 100 * h * wk, `Read up from ${h}: ${eq(`${h} ${X} ${fy$(wk)}`, fy$(h * wk))}.`),
          P$("", "What is a week's pay? (the gradient)", 100 * wk, `${eq(`${fy$(6 * wk)} ${DV} 6`, fy$(wk))}.`),
          P$("", "Find the 17.5% loading on 4 weeks of leave.", 100 * 4 * wk * .175, `${eq(`4 ${X} ${fy$(wk)}`, fy$(4 * wk))}; ${pcOf(o, 100 * 4 * wk, 17.5)}`) ]) };
    }
    if(L === "mild"){
      const xs = [0, 1, 2, 3, 4, 5], g = Object.assign({}, base, { yMax:6 * wk, lines:[{ pts:[[0, 0], [6, 6 * wk]], keyOnly:true }], dots:xs.map(x => Object.assign([x, x * wk], { keyOnly:true })) });
      return { full:true, side:true, text:`${N} earns <b>${fy$(wk)}</b> a week, with ${ldS(17.5)}. The normal pay for <i>w</i> weeks of leave is <i>P</i> = ${wk}<i>w</i>.`,
        fig:(op, key) => graphSVG(g, op, key),
        tbl:(op, key) => tableHTML([["<i>w</i>", "<i>P</i>"]].concat(xs.map(x => [String(x), x === 0 ? "$0" : B(fy$(x * wk))])), op, key, "si"),
        parts:withLabs([ PT("", "Complete the table, then plot the points and draw the line.", xs.map(x => `${x} → ${fy$(x * wk)}`).join(", "), xs.slice(2).map(x => eq(`${x} ${X} ${fy$(wk)}`, fy$(x * wk))).join("; ") + ".", { lines:0 }),
          P$("", "What is the gradient? What does it mean?", 100 * wk, `${eq(`${fy$(5 * wk)} ${DV} 5`, fy$(wk))}: each week of leave adds ${fy$(wk)} of normal pay.`, { ans:`${fy$(wk)} per week: the weekly pay`, lines:1 }),
          P$("", "The holiday pay, with the loading, is 1.175 times the normal pay. What is the gradient of its line?", 100 * wk * 1.175, eq(`1.175 ${X} ${fy$(wk)}`, fy$(wk * 1.175)), { unit:"a week" }) ]) };
    }
    const r = L === "medium" ? 17.5 : pick([15, 20, 25, 22.5]), m = 1 + r / 100, HW = wk * (100 + r) / 100, top = 6 * HW;
    const g = Object.assign({}, base, { yMax:Math.ceil(top / yU) * yU,
      lines:[{ pts:[[0, 0], [6, 6 * wk]], col:COL.pay, name:"normal pay", nameAt:[3.6, 3.6 * wk - yU * .75], anchor:"start" },
        { pts:[[0, 0], [6, top]], col:COL.hol, name:"holiday pay", nameAt:[3.3, 3.3 * HW + yU * .55], anchor:"end" }],
      dots:[[4, 4 * wk], [4, 4 * HW]] });
    if(L === "medium") return { full:true, side:true, text:`The graph shows ${N}'s normal pay and holiday pay (with ${ldS(17.5)}) for different numbers of weeks of leave. At 4 weeks the holiday pay is <b>${fy$(4 * HW)}</b>.`,
      fig:(op, key) => graphSVG(g, op, key),
      parts:withLabs([ P$("", "What is the normal pay for 4 weeks?", 100 * 4 * wk, `Read up from 4: ${fy$(4 * wk)}.`),
        P$("", "What is the loading for 4 weeks? (the gap between the lines)", 100 * 4 * wk * .175, eq(`${fy$(4 * HW)} ${MINUS} ${fy$(4 * wk)}`, fy$(4 * wk * .175))),
        P$("", "What is the gradient of each line?", 100 * wk, `Normal pay: ${eq(`${fy$(4 * wk)} ${DV} 4`, fy$(wk))}; holiday pay: ${eq(`${fy$(4 * HW)} ${DV} 4`, fy$(HW))}.`, { ans:`${fy$(wk)} and ${fy$(HW)} a week`, lines:2, ansLab:null }),
        PN("", "How many times as steep is the holiday-pay line?", m, "times", eq(`${fy$(HW)} ${DV} ${fy$(wk)}`, String(m)), { ans:String(m), unit:"" }) ]) };
    return { full:true, side:true, text:`The graph shows ${N}'s normal pay and holiday pay for different numbers of weeks of leave. At 4 weeks the two points marked are <b>${fy$(4 * wk)}</b> and <b>${fy$(4 * HW)}</b>.`,
      fig:(op, key) => graphSVG(g, op, key),
      parts:withLabs([ P$("", "What is the weekly pay?", 100 * wk, eq(`${fy$(4 * wk)} ${DV} 4`, fy$(wk))),
        PR("", "What is the leave loading rate?", r, `The gap: ${eq(`${fy$(4 * HW)} ${MINUS} ${fy$(4 * wk)}`, fy$(4 * (HW - wk)))}; ${eq(`${4 * (HW - wk)} ${DV} ${4 * wk} ${X} 100`, String(r))}, so ${pct(r)}.`),
        PT("", "Write a rule for the holiday pay <i>H</i> for <i>w</i> weeks of leave.", `H = ${HW}w`, `The gradient is ${eq(`${m} ${X} ${fy$(wk)}`, fy$(HW))} a week.`, { lines:1 }) ]) };
  }

  /* =====================================================================
     I  WORK BACKWARDS
     ===================================================================== */
  function qBack(L, i, o, used){
    const N = person(used);
    const kinds = { sweet:["leave", "weeks"], mild:["leave", "weeks", "rate"], medium:["wkH", "hr", "sal"], spicy:["rate", "weeksL", "sal", "wkH"] }[L];
    const k = kinds[i % kinds.length];
    if(k === "leave"){
      const { j, wk } = wkPay(L === "sweet" ? "sweet" : "mild"), lv = 4 * wk, Ld = lv * .175;
      if(L === "sweet" || o.pc !== "dec") return { full:true, pc:2, text:`${N} ${j.job} and took <b>4 weeks</b> of annual leave. The <b>17.5%</b> leave loading came to <b>${$c(Ld)}</b>.`,
        parts:withLabs([ P$("", "What was the normal pay for the 4 weeks?", lv, `17.5% is 7 lots of 2.5%: ${eq(`${$c(Ld)} ${DV} 7`, $c(Ld / 7))} is 2.5%; 100% is 40 lots: ${eq(`40 ${X} ${$c(Ld / 7)}`, $c(lv))}.`, { work:2 }),
          P$("", `What is ${N}'s weekly pay?`, wk, eq(`${$c(lv)} ${DV} 4`, $c(wk))) ]) };
      return { full:true, pc:2, text:`${N} ${j.job} and took <b>4 weeks</b> of annual leave. The <b>17.5%</b> leave loading came to <b>${$c(Ld)}</b>.`,
        parts:withLabs([ P$("", "What was the normal pay for the 4 weeks?", lv, eq(`${$c(Ld)} ${DV} 0.175`, $c(lv)), { work:2 }),
          P$("", `What is ${N}'s weekly pay?`, wk, eq(`${$c(lv)} ${DV} 4`, $c(wk))) ]) };
    }
    if(k === "weeks" || k === "weeksL"){
      const { j, wk } = wkPay(L === "sweet" ? "sweet" : "mild"), W = pick([2, 3, 5, 6]), H = W * wk * 1.175, Ld = W * wk * .175;
      if(k === "weeks") return one(`${N} ${j.job} and earns <b>${$c(wk)}</b> a week. With ${ldS(17.5)}, that is <b>${$c(wk * 1.175)}</b> for each week of leave. ${N}'s holiday pay was <b>${$c(H)}</b>. How many weeks of leave did ${N} take?`,
        PN("", "", W, "weeks", eq(`${$c(H)} ${DV} ${$c(wk * 1.175)}`, String(W)) + ".", { ansLab:"Weeks =", work:2 }));
      return one(`${N} ${j.job}, earns <b>${$c(wk)}</b> a week and has ${ldS(17.5)}. This year's loading came to <b>${$c(Ld)}</b>. How many weeks of leave did ${N} take?`,
        PN("", "", W, "weeks", `The loading on 1 week: ${eq(`0.175 ${X} ${$c(wk)}`, $c(wk * .175))}; ${eq(`${$c(Ld)} ${DV} ${$c(wk * .175)}`, String(W))}.`, { ansLab:"Weeks =", work:2 }));
    }
    if(k === "rate"){
      const { j, wk } = wkPay("mild"), W = pick([3, 4, 5]), lv = W * wk, r = pick([15, 17.5, 20, 22.5, 12.5]), Ld = lv * r / 100;
      return one(`${N} ${j.job}. For <b>${wks(W)}</b> of leave the normal pay was <b>${$c(lv)}</b> and the leave loading was <b>${$c(Ld)}</b>. What is the loading rate?`,
        PR("", "", r, `${eq(`${$c(Ld)} ${DV} ${$c(lv)} ${X} 100`, String(r))}, so ${pct(r)}.`, { ansLab:"Rate =", work:2 }));
    }
    if(k === "wkH"){
      let j, wk, W;
      for(let t = 0; t < 200; t++){ ({ j, wk } = wkPay(L === "spicy" ? "spicy" : "medium")); W = pick([3, 4, 5]); if((W * wk * 1175) % 1000 === 0) break; }
      const lv = W * wk, H = lv * 1.175;
      return { full:true, pc:2, text:`${N} ${j.job} and took <b>${wks(W)}</b> of annual leave with ${ldS(17.5)}. ${N}'s total holiday pay was <b>${$c(H)}</b>.`,
        parts:withLabs([ P$("", "What was the normal pay for the leave?", lv, `The holiday pay is 117.5% of the normal pay: ${eqm(`${$c(H)} ${DV} 1.175`, lv)}.`, { work:2 }),
          P$("", `What is ${N}'s weekly pay?`, wk, eqm(`${$c(lv)} ${DV} ${W}`, wk)) ]) };
    }
    if(k === "hr"){
      const { j, rate } = hrPay("mild"), wk = rate * 38, lv = 4 * wk, Ld = lv * .175;
      return { full:true, pc:3, text:`${N} ${j.job} and works a <b>38-hour</b> week. On <b>4 weeks</b> of leave the <b>17.5%</b> loading was <b>${$c(Ld)}</b>.`,
        parts:withLabs([ P$("", "What was the normal pay for the 4 weeks?", lv, eqm(`${$c(Ld)} ${DV} 0.175`, lv)),
          P$("", "What is a week's pay?", wk, eq(`${$c(lv)} ${DV} 4`, $c(wk))),
          P$("", `What is ${N}'s hourly rate?`, rate, eq(`${$c(wk)} ${DV} 38`, $c(rate)), { unit:"an hour" }) ]) };
    }
    /* sal */
    const { j, wk } = wkPay("mild"), W = 4, lv = W * wk, Ld = lv * .175, sal = 52 * wk;
    return { full:true, pc:3, text:`${N} ${j.job} on a salary. On <b>4 weeks</b> of leave the <b>17.5%</b> loading was <b>${$c(Ld)}</b>.`,
      parts:withLabs([ P$("", "What was the normal pay for the 4 weeks?", lv, eqm(`${$c(Ld)} ${DV} 0.175`, lv)),
        P$("", "What is a week's pay?", wk, eq(`${$c(lv)} ${DV} 4`, $c(wk))),
        P$("", `What is ${N}'s salary?`, sal, eq(`52 ${X} ${$c(wk)}`, $c(sal))) ]) };
  }

  /* =====================================================================
     J  COMPARE TWO JOBS
     ===================================================================== */
  function qCompare(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      for(let t = 0; t < 200; t++){
        const { j, wk } = wkPay("sweet"), up = 4000 * R(1, 6), wB = wk + up, A = 4 * wk * 1.175, Bv = 4 * wB;
        if(Math.abs(A - Bv) < 2000) continue;
        const more = A > Bv ? "Job A" : "Job B", d = Math.abs(A - Bv);
        return { full:true, pc:3, text:`${N} is offered two jobs. <b>Job A</b> pays <b>${$c(wk)}</b> a week with ${ldS(17.5)}. <b>Job B</b> pays <b>${$c(wB)}</b> a week with no leave loading. Both have <b>4 weeks</b> of annual leave.`,
          parts:withLabs([ P$("", "Holiday pay in Job A:", A, `${leaveWhy(4, wk)}; ${eq(`${$c(4 * wk)} + ${$c(4 * wk * .175)}`, $c(A))}.`),
            P$("", "Holiday pay in Job B:", Bv, leaveWhy(4, wB) + "."),
            P$("", "Which pays more for the 4 weeks of leave, and by how much?", d, `${more}: ${eq(`${$c(Math.max(A, Bv))} ${MINUS} ${$c(Math.min(A, Bv))}`, $c(d))}.`, { ans:`${more}, by ${$c(d)}` }) ]) };
      }
    }
    if(L === "mild" || L === "medium"){
      for(let t = 0; t < 300; t++){
        const lv = L === "mild" ? "mild" : "medium", { wk } = wkPay(lv), r = 17.5;
        let A, aText, aWhy;
        if(L === "mild"){ A = 52 * wk + Math.round(4 * wk * .175); aText = `pays <b>${$c(wk)}</b> a week with ${ldS(r)} on <b>4 weeks</b> of leave`; aWhy = `${eq(`52 ${X} ${$c(wk)}`, $c(52 * wk))}; loading ${eqm(`0.175 ${X} 4 ${X} ${$c(wk)}`, 4 * wk * .175)}; ${eqm(`${$c(52 * wk)} + ${$c(4 * wk * .175)}`, A)}`; }
        else { const h = hrPay("medium"), w2 = h.rate * 38; A = 52 * w2 + Math.round(4 * w2 * .175); aText = `pays <b>${$c(h.rate)}</b> an hour for a <b>38-hour</b> week, with ${ldS(r)} on <b>4 weeks</b> of leave`; aWhy = `${eq(`38 ${X} ${$c(h.rate)}`, $c(w2))}; ${eq(`52 ${X} ${$c(w2)}`, $c(52 * w2))}; loading ${eqm(`0.175 ${X} 4 ${X} ${$c(w2)}`, 4 * w2 * .175)}; ${eqm(`${$c(52 * w2)} + ${$c(4 * w2 * .175)}`, A)}`; }
        const Bv = 100 * 100 * Math.round((A / 100 + pick([-1, 1]) * R(3, 18) * 100) / 100);
        if(Math.abs(A - Bv) < 5000) continue;
        const more = A > Bv ? "Job A" : "Job B", d = Math.abs(A - Bv);
        return { full:true, pc:3, text:`${N} is choosing between two jobs. <b>Job A</b> ${aText}. <b>Job B</b> pays a salary of <b>${$c(Bv)}</b> a year with no leave loading.`,
          parts:withLabs([ P$("", "What is the year's income in Job A?", A, aWhy + "."),
            P$("", "What is the year's income in Job B?", Bv, `The salary: ${$c(Bv)}.`, { work:0 }),
            P$("", "Which pays more over a year, and by how much?", d, `${more}: ${eqm(`${$c(Math.max(A, Bv))} ${MINUS} ${$c(Math.min(A, Bv))}`, d)}.`, { ans:`${more}, by ${ansM(d)}` }) ]) };
      }
    }
    /* spicy: the salary that would match a salary plus loading */
    const { j, wk } = wkPay("mild"), sal = 52 * wk, Ld = 4 * wk * .175, Y = sal + Ld, pc = Math.round(Ld / sal * 10000) / 100;
    return { full:true, pc:2, text:`<b>Job B</b> pays a salary of <b>${$c(sal)}</b> a year, with ${ldS(17.5)} on <b>4 weeks</b> of leave. <b>Job A</b> pays no leave loading.`,
      parts:withLabs([ P$("", "What is the year's income in Job B?", Y, `${eq(`${$c(sal)} ${DV} 52`, $c(wk))} a week; loading ${eqm(`0.175 ${X} 4 ${X} ${$c(wk)}`, Ld)}; ${eqm(`${$c(sal)} + ${$c(Ld)}`, Y)}.`),
        P$("", "What salary would Job A have to pay to match it?", Y, `The same income: ${ansM(Y).replace(/ <small.*$/, "")}.`, { work:0, round:1 }),
        PT("", `Sam says Job A must pay 17.5% more than Job B. Explain why that is wrong.`, `The loading is only on 4 weeks' pay: about ${pc}% of the salary, not 17.5%.`, `${eqn(`${$c(Ld)} ${DV} ${$c(sal)} ${X} 100 ≈ ${pc.toFixed(2)}`)}%; ${eqn(`17.5 ${X} 4 ${DV} 52 ≈ ${(17.5 * 4 / 52).toFixed(2)}`)}.`, { lines:2 }) ]) };
  }

  /* =====================================================================
     K  SPOT THE MISTAKE
     ===================================================================== */
  const MKINDS = [["oneWeek", 0], ["decimal", 0], ["fortnight", 1], ["hours", 1], ["salary", 2], ["year", 2], ["back", 3], ["weeks48", 3]];
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  function qMistake(L, i, o, used){
    const N = person(used), lvi = LVI[L];
    const pool = MKINDS.filter(m => m[1] <= lvi).map(m => m[0]), fresh = MKINDS.filter(m => m[1] === lvi).map(m => m[0]);
    if(!used.mk || !used.mk.length) used.mk = shuffle(pool);
    let k = i % 2 === 0 && fresh.length ? pick(fresh) : used.mk.pop();
    if(used.has("mk:" + k)){ const alt = pool.find(x => !used.has("mk:" + x)); if(alt) k = alt; }
    used.add("mk:" + k);
    const { wk } = wkPay(lvi < 2 ? "sweet" : "mild"), lv = 4 * wk, Ld = lv * .175;
    let intro, work, fix, right;
    if(k === "oneWeek"){
      intro = `${N} earns ${$c(wk)} a week and takes 4 weeks of leave with a 17.5% loading. ${N} worked out the loading:`;
      work = `0.175 ${X} ${$c(wk)} = ${$c(wk * .175)}`;
      fix = "That is the loading for 1 week. The loading is on the pay for all 4 weeks of leave.";
      right = P$("", "Find the correct loading.", Ld, `${leaveWhy(4, wk)}; ${eq(`0.175 ${X} ${$c(lv)}`, $c(Ld))}.`);
    } else if(k === "decimal"){
      intro = `${N} earns ${$c(wk)} a week and takes 4 weeks of leave with a 17.5% loading. ${N} wrote:`;
      work = `4 ${X} ${$c(wk)} = ${$c(lv)}<br>1.75 ${X} ${$c(lv)} = ${$c(lv * 1.75)}`;
      fix = "17.5% is 17.5 out of 100: 0.175, not 1.75. (The answer is 10 times too big, more than the pay itself.)";
      right = P$("", "Find the correct loading.", Ld, eq(`0.175 ${X} ${$c(lv)}`, $c(Ld)));
    } else if(k === "fortnight"){
      intro = `${N} is paid ${$c(2 * wk)} a fortnight and takes 4 weeks of leave with a 17.5% loading. ${N} wrote:`;
      work = `4 ${X} ${$c(2 * wk)} = ${$c(8 * wk)}<br>0.175 ${X} ${$c(8 * wk)} = ${$c(8 * wk * .175)}`;
      fix = `${$c(2 * wk)} is the pay for 2 weeks, not 1. 4 weeks is 2 fortnights.`;
      right = P$("", "Find the correct loading.", Ld, `${eq(`2 ${X} ${$c(2 * wk)}`, $c(lv))}; ${eq(`0.175 ${X} ${$c(lv)}`, $c(Ld))}.`);
    } else if(k === "hours"){
      const h = hrPay("mild"), w2 = h.rate * 38, L2 = 4 * w2 * .175;
      intro = `${N} earns ${$c(h.rate)} an hour for a 38-hour week and takes 4 weeks of leave with a 17.5% loading. ${N} wrote:`;
      work = `4 ${X} ${$c(h.rate)} = ${$c(4 * h.rate)}<br>0.175 ${X} ${$c(4 * h.rate)} = ${$c(.7 * h.rate)}`;
      fix = `${$c(h.rate)} is one hour's pay. A week's pay is 38 hours' pay.`;
      right = P$("", "Find the correct loading.", L2, `${eq(`38 ${X} ${$c(h.rate)}`, $c(w2))}; ${eq(`4 ${X} ${$c(w2)}`, $c(4 * w2))}; ${eqm(`0.175 ${X} ${$c(4 * w2)}`, L2)}.`);
    } else if(k === "salary"){
      const sal = 52 * wk;
      intro = `${N} is on a salary of ${$c(sal)} a year and takes 4 weeks of leave with a 17.5% loading. ${N} wrote:`;
      work = `0.175 ${X} ${$c(sal)} = ${$c(sal * .175)}`;
      fix = "That puts the loading on the whole year's pay. It is only on the pay for the 4 weeks of leave.";
      right = P$("", "Find the correct loading.", Ld, `${eq(`${$c(sal)} ${DV} 52`, $c(wk))}; ${leaveWhy(4, wk)}; ${eq(`0.175 ${X} ${$c(lv)}`, $c(Ld))}.`);
    } else if(k === "year"){
      const sal = 52 * wk;
      intro = `${N} is on a salary of ${$c(sal)} and has 4 weeks of leave with a ${$c(Ld)} loading. For the year's income ${N} wrote:`;
      work = `${$c(sal)} + ${$c(lv)} + ${$c(Ld)} = ${$c(sal + lv + Ld)}`;
      fix = `The 4 weeks of leave pay (${$c(lv)}) are already part of the salary: it pays all 52 weeks. Only the loading is extra.`;
      right = P$("", "Find the correct income for the year.", sal + Ld, eq(`${$c(sal)} + ${$c(Ld)}`, $c(sal + Ld)));
    } else if(k === "back"){
      const H = lv * 1.175;
      intro = `${N}'s holiday pay for 4 weeks, with a 17.5% loading, was ${$c(H)}. To find the loading ${N} wrote:`;
      work = `0.175 ${X} ${$c(H)} = ${$c(H * .175)}`;
      fix = "The loading is 17.5% of the normal pay, not of the holiday pay. The holiday pay is 117.5% of the normal pay.";
      right = P$("", "Find the correct loading.", Ld, `${eq(`${$c(H)} ${DV} 1.175`, $c(lv))}; ${eq(`${$c(H)} ${MINUS} ${$c(lv)}`, $c(Ld))}.`);
    } else {
      const sal = 52 * wk, w48 = sal / 48;
      intro = `${N} is on a salary of ${$c(sal)} and takes 4 weeks of leave with a 17.5% loading. ${N} said 4 weeks are leave, so worked out a week's pay as:`;
      work = `${$c(sal)} ${DV} 48 = ${$c(w48)}`;
      fix = "The salary pays all 52 weeks, leave included. A week's pay is the salary ÷ 52.";
      right = P$("", "Find the correct loading.", Ld, `${eq(`${$c(sal)} ${DV} 52`, $c(wk))}; ${leaveWhy(4, wk)}; ${eq(`0.175 ${X} ${$c(lv)}`, $c(Ld))}.`);
    }
    return { full:true, pc:2, said:{ intro, work }, mk:k, parts:withLabs([ PT("", "What went wrong?", fix, "", { lines:2 }), right ]) };
  }

  /* =====================================================================
     L  FLUENCY
     ===================================================================== */
  const FKINDS = ["load", "hol", "fort", "hr", "sal", "year", "back", "rate"];
  function qFluency(L, i, o, used){
    if(!used.fk || !used.fk.length) used.fk = shuffle(FKINDS);
    const k = used.fk.pop(), lv = L === "spicy" ? "medium" : L === "medium" ? "mild" : "sweet", { wk } = wkPay(lv);
    const F = (expr, v, kind, why, ans) => ({ expr, val:v, vk:kind, ans:ans || (kind === "$" ? ansM(v) : nf(v)), why });
    if(k === "load") return F(`17.5% of ${$c(4 * wk)}`, 4 * wk * .175, "$", eqm(`0.175 ${X} ${$c(4 * wk)}`, 4 * wk * .175));
    if(k === "hol") return F(`4 weeks at ${$c(wk)} + 17.5%`, 4 * wk * 1.175, "$", eqm(`1.175 ${X} 4 ${X} ${$c(wk)}`, 4 * wk * 1.175));
    if(k === "fort") return F(`${$c(2 * wk)} a fortnight, per week`, wk, "$", eq(`${$c(2 * wk)} ${DV} 2`, $c(wk)));
    if(k === "hr"){ const h = hrPay(lv === "sweet" ? "mild" : lv); return F(`${$c(h.rate)} an hour × 38 hours`, h.rate * 38, "$", eq(`38 ${X} ${$c(h.rate)}`, $c(h.rate * 38))); }
    if(k === "sal") return F(`${$c(52 * wk)} a year, per week`, wk, "$", eq(`${$c(52 * wk)} ${DV} 52`, $c(wk)));
    if(k === "year") return F(`salary ${$c(52 * wk)} + 17.5% on 4 weeks`, 52 * wk + .7 * wk, "$", eqm(`${$c(52 * wk)} + 0.175 ${X} 4 ${X} ${$c(wk)}`, 52.7 * wk));
    if(k === "back") return F(`leave pay when 17.5% of it is ${$c(.7 * wk)}`, 4 * wk, "$", eq(`${$c(.7 * wk)} ${DV} 0.175`, $c(4 * wk)));
    const r = pick([15, 20, 22.5, 12.5]); return F(`${pct(r)} of ${$c(4 * wk)}`, 4 * wk * r / 100, "$", eqm(`${dc(r)} ${X} ${$c(4 * wk)}`, 4 * wk * r / 100));
  }
