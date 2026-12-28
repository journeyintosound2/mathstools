  /* =====================================================================
     EARNING MONEY — WORKSHEET CREATOR: the question bank (2026-12-06)
     MA5-FIN-C-01 "Solve problems involving earning money", built beside the
     Earning Money teaching tool (interactive-tools/stage-5/number/earning-money/)
     and its Student Quiz. Money is kept in CENTS throughout.

     Every key reason is written as checkable equations: eq()/eqm() wrap each one
     in <span class="eqn">, and the automated check re-evaluates every one of them
     (× ÷ + −, ½ ¼ ¾, %, $ and commas), so the key cannot carry a wrong sum.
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
  const $2 = c => { c = Math.round(c); return "$" + Math.floor(c / 100).toLocaleString("en-AU") + "." + String(c % 100).padStart(2, "0"); };
  const near = c => fc(c) ? " (to the nearest cent)" : "";
  const ansM = c => $c(c) + (fc(c) ? ' <small class="nc">to the nearest cent</small>' : "");
  const FR = { 0.25:"¼", 0.5:"½", 0.75:"¾" };
  function fh(h){ const w = Math.floor(h + 1e-9), f = Math.round((h - w) * 1000) / 1000; if(!f) return String(w); if(FR[f]) return (w ? w : "") + FR[f]; return String(Math.round(h * 1000) / 1000); }
  const pct = p => String(Math.round(p * 1000) / 1000) + "%";
  const eqn = s => `<span class="eqn">${s}</span>`;
  const eq = (...p) => eqn(p.join(" = "));
  const eqm = (lhs, c) => eqn(`${lhs} ${fc(c) ? "≈" : "="} ${$c(c)}`);    /* money: ≈ when it rounds to the cent */
  const bdi = s => `<b>${s}</b>`;
  const an = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
  const plural = (n, w) => `${fh(n)} ${w}${n === 1 ? "" : "s"}`;
  function tm(m){ let h = Math.floor(m / 60), mm = m % 60; const ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return `${h}:${String(mm).padStart(2, "0")} ${ap}`; }
  function hm(m){ const h = Math.floor(m / 60), mm = m % 60; return mm ? `${h} h ${mm} min` : `${h} h`; }

  const DAY = {
    wk:{ m:1, name:"weekday", cls:"wk" },
    sat:{ m:1.5, name:"Saturday", plural:"Saturdays", cls:"sat" },
    sun:{ m:2, name:"Sunday", plural:"Sundays", cls:"sun" },
    ph:{ m:2.5, name:"public holiday", plural:"Public holidays", cls:"ph" }
  };
  const MW = { 1:"the ordinary rate", 1.25:"time-and-a-quarter", 1.5:"time-and-a-half", 1.75:"time-and-three-quarters", 2:"double time", 2.25:"double time and a quarter", 2.5:"double time and a half" };
  const mx = m => `${X}${fh(m)}`;

  const NAMES = ["Ava", "Noah", "Mia", "Jack", "Zara", "Leo", "Isla", "Kai", "Ruby", "Omar", "Chloe", "Hamish", "Priya", "Tane", "Lily", "Ethan", "Amira", "Lucas",
    "Grace", "Mateo", "Sienna", "Hassan", "Olivia", "Jun", "Aisha", "Ben", "Mei", "Cooper", "Ana", "Billy", "Sana", "Finn", "Leila", "Marco", "Ivy", "Raj"];
  const JOBS = ["barista", "retail assistant", "waiter", "lifeguard", "kitchen hand", "apprentice electrician", "pharmacy assistant", "farmhand", "checkout operator",
    "childcare educator", "swim instructor", "cleaner", "nurse", "carpenter", "dental assistant", "delivery driver", "hairdresser", "warehouse worker", "landscaper", "chef"];
  const JOBS_SAL = ["accountant", "engineer", "teacher", "marketing manager", "graphic designer", "software developer", "architect", "physiotherapist", "journalist",
    "pharmacist", "surveyor", "librarian", "office manager", "data analyst"];
  function person(used, sal){
    if(!used.names || !used.names.length) used.names = shuffle(NAMES);
    return { name:used.names.pop(), job:pick(sal ? JOBS_SAL : JOBS) };
  }
  /* hourly rates by level (cents). Medium and Spicy use multiples of 4 cents, so ×1¼, ×1½, ×1¾, ×2¼ and ×2½ stay whole cents */
  function rate(L){
    if(L === "sweet") return 100 * R(18, 32);
    if(L === "mild") return 50 * R(40, 76);
    return 4 * R(525, 1200);
  }
  const rateEven = L => L === "sweet" ? 200 * R(9, 16) : L === "mild" ? 100 * R(20, 38) : 4 * R(525, 1200);   /* ×1½ stays whole dollars at Sweet */
  /* a shift with start, finish and an unpaid break; worked time in half hours (Medium) or quarter hours (Spicy) */
  function shiftTimes(L, maxH){
    const step = L === "spicy" ? 15 : 30;
    for(let t = 0; t < 400; t++){
      const start = 6 * 60 + step * R(0, Math.floor(5 * 60 / step));
      const brk = pick(L === "spicy" ? [30, 45, 60] : [30, 60]);
      const worked = step * R(Math.ceil(4 * 60 / step), Math.floor((maxH || 9) * 60 / step));
      const finish = start + worked + brk;
      if(finish <= 21 * 60 + 30) return { start, finish, brk, hours:worked / 60 };
    }
    return { start:480, finish:990, brk:30, hours:8 };
  }
  const timesWhy = t => `${tm(t.start)} to ${tm(t.finish)} is ${hm(t.finish - t.start)}; take away the ${t.brk}-minute break: ${hm(t.hours * 60)} = ${fh(t.hours)} hours.`;
  /* overtime: hours past the base are stretched by each tier's multiplier */
  const TIER1 = () => [{ n:Infinity, m:1.5 }];
  const TIER2 = n1 => [{ n:n1, m:1.5 }, { n:Infinity, m:2 }];
  function paidOT(W, base, tiers){ if(W <= base) return W; let p = base, left = W - base; for(const t of tiers){ const n = Math.min(left, t.n); p += n * t.m; left -= n; if(left <= 0) break; } return p; }
  function otSplit(W, base, tiers){ const out = []; let left = W - base; for(const t of tiers){ const n = Math.min(left, t.n); if(n > 0) out.push({ n, m:t.m }); left -= n; if(left <= 0) break; } return out; }
  const otRule = (base, tiers) => tiers.length > 1
    ? `The first <b>${base} hours</b> each week are paid at the ordinary rate. The next <b>${tiers[0].n} hours</b> are paid at <b>time-and-a-half</b>, and any more at <b>double time</b>.`
    : `The first <b>${base} hours</b> each week are paid at the ordinary rate. Overtime is paid at <b>time-and-a-half</b>.`;
  const twoTier = (L, o) => o.ot === "two" ? L !== "sweet" : o.ot === "both" ? (L === "medium" || L === "spicy") : false;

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
  const COL = { pay:"#1d4ed8", hrs:"#0f766e", wk:"#475569", key:"#15803d", tick:"#111827", guide:"#cbd5e1" };
  function nlSVG(o, opts, key, wmm){
    const W = Math.min(wmm, o.w || 172), rows = o.rows, n = rows.length, three = n > 2, end = three ? 10 : 6;
    const padL = 25, padR = 9, x0 = padL, x1 = W - padR, d = three ? 6.7 : 4.9, y0 = d + 3.3;
    const vmax = o.vmax || Math.max(...o.marks.map(m => m.v));
    let xs = o.marks.map(m => x0 + (m.v / vmax) * (x1 - x0 - end));
    const order = o.marks.map((m, i) => i).sort((a, b) => o.marks[a].v - o.marks[b].v);
    let scaled = true;
    for(let k = 1; k < order.length; k++) if(xs[order[k]] - xs[order[k - 1]] < (o.minGap || 15)) scaled = false;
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
  /* a part: { lab, ask, ansLab, pre, unit, work, lines, ans, why, val, vk } — vk "$" (cents) or "h"/"n" (number) */
  const P$ = (lab, ask, c, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"$", ans:ansM(c), why, val:c, vk:"$", work:1 }, o || {});
  const PN = (lab, ask, v, unit, why, o) => Object.assign({ lab, ask, ansLab:"", unit, ans:`${fh(v)} ${unit}`, why, val:v, vk:"n", work:1 }, o || {});
  const PT = (lab, ask, ans, why, o) => Object.assign({ lab, ask, ansLab:null, lines:2, ans, why, vk:"t", work:0 }, o || {});
  const labs = "abcdefg";
  const L_ = i => `(${labs[i]})`;
  function withLabs(parts){ if(parts.length > 1) parts.forEach((p, i) => { p.lab = L_(i); }); else parts[0].lab = ""; return parts; }

  /* =====================================================================
     A  HOURLY PAY — a shift, a week, half hours, days, start and finish times
     ===================================================================== */
  function qHourly(L, i, o, used){
    const p = person(used), r = rate(L), N = p.name;
    const kinds = { sweet:["shift", "week", "shift", "week"], mild:["half", "days", "week", "half"], medium:["times", "days", "times", "week"], spicy:["hm", "times", "days", "times"] }[L];
    const k = kinds[i % kinds.length];
    const intro = `${N} works as ${an(p.job)} and earns <b>${$c(r)}</b> an hour.`;
    if(k === "times"){
      const t = shiftTimes(L), pay = r * t.hours;
      return { text:`${intro} One day ${N} starts at <b>${tm(t.start)}</b> and finishes at <b>${tm(t.finish)}</b>, with a <b>${t.brk}-minute</b> unpaid break.`,
        parts:withLabs([ PN("", `How many hours did ${N} work?`, t.hours, "hours", timesWhy(t)),
                         P$("", `How much did ${N} earn?`, pay, eqm(`${fh(t.hours)} ${X} ${$c(r)}`, pay)) ]) };
    }
    if(k === "days"){
      const d = R(3, 5), h = L === "sweet" ? R(4, 8) : L === "mild" ? R(4, 8) + (Math.random() < .5 ? .5 : 0) : R(5, 8) + pick([0, .5, .25, .75].slice(0, L === "spicy" ? 4 : 2));
      const H = d * h, pay = r * H;
      return { text:`${intro} ${N} works <b>${fh(h)} hours</b> a day for <b>${d} days</b>. How much does ${N} earn?`,
        parts:withLabs([ P$("", "", pay, `${eq(`${d} ${X} ${fh(h)}`, fh(H))} hours, and ${eqm(`${fh(H)} ${X} ${$c(r)}`, pay)}.`, { ansLab:"Pay =" }) ]) };
    }
    if(k === "hm"){
      const H = R(5, 9) + pick([.25, .5, .75]), pay = r * H, mins = Math.round((H % 1) * 60);
      return { text:`${intro} On Monday ${N} works <b>${Math.floor(H)} hours ${mins} minutes</b>. How much does ${N} earn?`,
        parts:withLabs([ P$("", "", pay, `${mins} minutes is ${FR[H % 1]} of an hour, so ${fh(H)} hours: ${eqm(`${fh(H)} ${X} ${$c(r)}`, pay)}.`, { ansLab:"Pay =", work:2 }) ]) };
    }
    const H = k === "shift" ? R(3, 9) : k === "half" ? R(3, 8) + .5 : pick(L === "sweet" ? [15, 20, 24, 25, 30, 32, 35, 36, 38, 40] : [35, 36, 37, 38, 39, 40]);
    const pay = r * H;
    const what = k === "week" ? `a <b>${H}-hour</b> week` : k === "half" ? `a shift of <b>${fh(H)} hours</b>` : `a <b>${H}-hour</b> shift`;
    return { text:`${intro} How much does ${N} earn for ${what}?`,
      parts:withLabs([ P$("", "", pay, eqm(`${fh(H)} ${X} ${$c(r)}`, pay), { ansLab:"Pay =" }) ]) };
  }

  /* =====================================================================
     B  THE NUMBER LINES — the teaching tool's double (and triple) number lines
     ===================================================================== */
  /* the tool's strategy for H hours: stepping stones from 1 hour */
  function stones(H){
    if(H <= 10) return { st:[1, H, 10].filter((v, j, a) => a.indexOf(v) === j).sort((a, b) => a - b), how:H === 10 ? "× 10" : `× ${H}` };
    const t = Math.floor(H / 10), d = H % 10;
    if(d === 0) return { st:[1, 10, H], how:`× 10, then × ${t}` };
    if(d <= 4) return { st:[1, 10, 10 * t, H].filter((v, j, a) => a.indexOf(v) === j), how:t === 1 ? `× 10, then add ${d} hours' pay` : `× 10, × ${t}, then add ${d} hours' pay` };
    if(d === 5) return { st:[1, 5, 10, 10 * t, H].filter((v, j, a) => a.indexOf(v) === j), how:t === 1 ? `× 10, then add 5 hours' pay (half of 10 hours)` : `× 10, × ${t}, then add 5 hours' pay (half of 10 hours)` };
    return { st:[1, 10, 10 * (t + 1), H], how:`× 10, × ${t + 1}, then take away ${10 - d} hours' pay` };
  }
  function qLines(L, i, o, used){
    const p = person(used), N = p.name;
    const ROWS2 = [{ name:"PAY", c:"pay" }, { name:"HOURS", c:"hrs" }];
    if(L === "sweet"){
      const r = rate("sweet"), H = pick([2, 3, 4, 6, 7, 8, 9]);
      const marks = [{ v:0, t:["$0", "0"] }, { v:1, t:[$c(r), "1 h"] }, { v:H, t:[B($c(r * H)), `${H} h`] }, { v:10, t:[B($c(10 * r)), "10 h"] }];
      return { full:true, pc:2, text:`${N} earns <b>${$c(r)}</b> an hour. Every hour earns the same, so the two amounts stay in proportion.`,
        fig:(op, key, w) => nlSVG({ rows:ROWS2, marks, w:172 }, op, key, w),
        parts:withLabs([ PT("", "Fill in the boxes on the double number line.", `10 h → ${$c(10 * r)}; ${H} h → ${$c(H * r)}`, `${eq(`10 ${X} ${$c(r)}`, $c(10 * r))}; ${eq(`${H} ${X} ${$c(r)}`, $c(H * r))}.`, { lines:0 }),
          PN("", `How many hours would ${N} need to work to earn <b>${$c(20 * r)}</b>?`, 20, "hours", `${$c(20 * r)} is 2 ${X} ${$c(10 * r)}, so 2 ${X} 10 hours: ${eq(`${$c(20 * r)} ${DV} ${$c(r)}`, "20")}.`) ]) };
    }
    if(L === "mild"){
      const r = rate("mild"), H = pick([12, 13, 14, 15, 16, 18, 19, 23, 24, 25, 27, 28, 29, 32, 35, 36, 37, 38, 39]);
      const S = stones(H), marks = [{ v:0, t:["$0", "0"] }];
      S.st.forEach(v => marks.push({ v, t:[v === 1 ? $c(r) : B($c(v * r)), `${v} h`] }));
      return { full:true, pc:2, text:`${N} earns <b>${$c(r)}</b> an hour and works <b>${H} hours</b>. Use the double number line to find the pay, one step at a time.`,
        fig:(op, key, w) => nlSVG({ rows:ROWS2, marks, w:172 }, op, key, w),
        parts:withLabs([ PT("", "Fill in the boxes.", S.st.filter(v => v !== 1).map(v => `${v} h → ${$c(v * r)}`).join("; "), S.st.filter(v => v !== 1).map(v => eq(`${v} ${X} ${$c(r)}`, $c(v * r))).join("; ") + ".", { lines:0 }),
          PT("", `Explain how you got from 1 hour to ${H} hours.`, `From 1 hour: ${S.how}.`, `Check: ${eq(`${H} ${X} ${$c(r)}`, $c(H * r))}.`, { lines:2 }) ]) };
    }
    if(L === "medium" && i % 2 === 0){
      const day = pick(["sat", "sun", "ph"]), d = DAY[day], m = d.m, r = rate("medium"), W = m === 2 ? R(3, 8) : 2 * R(2, 4), P = W * m;
      const ROWS3 = [{ name:"PAY", c:"pay" }, { name:"PAID HOURS", c:"hrs" }, { name:"WORKED", c:"wk" }];
      const marks = [{ v:0, t:["$0", "0", "0"] }, { v:1, t:[$c(r), "1 h", ""] }, { v:m, t:[B($c(r * m)), `${fh(m)} h`, "1 h"] }, { v:P, t:[B($c(r * P)), B(`${fh(P)} h`), `${W} h`] }];
      return { full:true, pc:2, text:`${d.plural} pay <b>${MW[m]}</b>. ${N} earns <b>${$c(r)}</b> an hour and works <b>${W} hours</b> on a ${d.name}. Each hour worked is paid as ${fh(m)} hours.`,
        fig:(op, key, w) => nlSVG({ rows:ROWS3, marks, w:172 }, op, key, w),
        parts:withLabs([ PT("", "Fill in the boxes.", `1 h worked → ${fh(m)} paid h → ${$c(r * m)}; ${W} h worked → ${fh(P)} paid h → ${$c(r * P)}`, `${eq(`${fh(m)} ${X} ${$c(r)}`, $c(r * m))}; ${eq(`${W} ${X} ${fh(m)}`, fh(P))}; ${eq(`${fh(P)} ${X} ${$c(r)}`, $c(r * P))}.`, { lines:0 }),
          P$("", `Check the pay a different way: use the ${d.name} hourly rate.`, r * P, eqm(`${W} ${X} ${$c(r * m)}`, r * P)) ]) };
    }
    if(L === "medium"){
      const wk = 2000 * R(40, 110), S = wk * 52;          /* weekly pay a multiple of $20 */
      const marks = [{ v:0, t:["$0", "0"] }, { v:1, t:[B($c(wk)), "1 week"] }, { v:2, t:[B($c(2 * wk)), "2 weeks"] }, { v:52, t:[$c(S), "52 weeks"] }];
      return { full:true, pc:2, text:`${N} is ${an(person(used, true).job)} on a salary of <b>${$c(S)}</b> a year. A year is 52 weeks.`,
        fig:(op, key, w) => nlSVG({ rows:[{ name:"PAY", c:"pay" }, { name:"WEEKS", c:"wk" }], marks, w:172 }, op, key, w),
        parts:withLabs([ PT("", "Fill in the boxes for 1 week and 2 weeks.", `1 week → ${$c(wk)}; 2 weeks → ${$c(2 * wk)}`, `${eq(`${$c(S)} ${DV} 52`, $c(wk))}; ${eq(`2 ${X} ${$c(wk)}`, $c(2 * wk))}.`, { lines:0 }),
          P$("", `How much is earned in 13 weeks (a quarter of a year)?`, 13 * wk, `${eqm(`13 ${X} ${$c(wk)}`, 13 * wk)}, or ${eqm(`${$c(S)} ${DV} 4`, S / 4)}.`) ]) };
    }
    /* spicy */
    if(i % 2 === 0){
      const wk = 60 * 100 * R(15, 40), S = wk * 52, mo = S / 12;
      const ROWS3 = [{ name:"PAY", c:"pay" }, { name:"WEEKS", c:"wk" }, { name:"MONTHS", c:"hrs" }];
      const marks = [{ v:0, t:["$0", "0", "0"] }, { v:4, t:[B($c(4 * wk)), "4", ""] }, { v:52 / 12, t:[B($c(mo)), "4⅓", "1"] }, { v:52, t:[$c(S), "52", "12"] }];
      return { full:true, pc:2, text:`${N} earns <b>${$c(S)}</b> a year. A year is 52 weeks, and also 12 months.`,
        fig:(op, key, w) => nlSVG({ rows:ROWS3, marks, w:172 }, op, key, w),
        parts:withLabs([ PT("", "Fill in the boxes.", `4 weeks → ${$c(4 * wk)}; 1 month → ${$c(mo)}`, `${eq(`${$c(S)} ${DV} 52 ${X} 4`, $c(4 * wk))}; ${eq(`${$c(S)} ${DV} 12`, $c(mo))}.`, { lines:0 }),
          P$("", "How much more is a month's pay than 4 weeks' pay?", mo - 4 * wk, eq(`${$c(mo)} − ${$c(4 * wk)}`, $c(mo - 4 * wk))),
          PT("", "Explain why a month is not 4 weeks.", "A month is 52 ÷ 12 = 4⅓ weeks, a third of a week more than 4 weeks.", `The difference is a third of a week's pay: ${eq(`${$c(wk)} ${DV} 3`, $c(wk / 3))}.`, { lines:1 }) ]) };
    }
    const r = rate("spicy"), base = 38, d = 2 * R(1, 3), W = base + d, P = base + 1.5 * d;
    const ROWS3 = [{ name:"PAY", c:"pay" }, { name:"PAID HOURS", c:"hrs" }, { name:"WORKED", c:"wk" }];
    const marks = [{ v:0, t:["$0", "0", "0"] }, { v:1, t:[$c(r), "1 h", ""] }, { v:base, t:[B($c(base * r)), "38 h", "38 h"] }, { v:P, t:[B($c(P * r)), B(`${fh(P)} h`), `${W} h`] }];
    return { full:true, pc:2, text:`${N} earns <b>${$c(r)}</b> an hour. ${otRule(base, TIER1())} ${N} works <b>${W} hours</b> this week.`,
      fig:(op, key, w) => nlSVG({ rows:ROWS3, marks, w:172 }, op, key, w),
      parts:withLabs([ PT("", "Fill in the boxes.", `38 h → ${$c(38 * r)}; ${W} h worked → ${fh(P)} paid h → ${$c(P * r)}`, `${eq(`38 ${X} ${$c(r)}`, $c(38 * r))}; ${eq(`38 + ${d} ${X} 1½`, fh(P))}; ${eq(`${fh(P)} ${X} ${$c(r)}`, $c(P * r))}.`, { lines:0 }),
        PT("", "Why do the hours worked and the paid hours stop matching after 38 hours?", "After 38 hours, every hour worked is paid as 1½ hours (overtime).", `So the ${d} overtime hours count as ${eq(`${d} ${X} 1½`, fh(1.5 * d))} paid hours.`, { lines:2 }) ]) };
  }

  /* =====================================================================
     C  PAY PERIODS — 52 weeks, 26 fortnights, 12 months in a year
     ===================================================================== */
  function qPeriods(L, i, o, used){
    const p = person(used, true), N = p.name;
    if(L === "sweet"){
      if(i % 2 === 0){
        const W = 10000 * R(8, 20);          /* $800–$2000 in $100s */
        return { full:true, pc:2, text:`${N} is ${an(p.job)} and is paid <b>${$c(W)}</b> a week.`,
          parts:withLabs([ P$("", `How much is ${N} paid each fortnight?`, 2 * W, eq(`2 ${X} ${$c(W)}`, $c(2 * W))),
                           P$("", `How much is ${N} paid in a year?`, 52 * W, eq(`52 ${X} ${$c(W)}`, $c(52 * W))) ]) };
      }
      const W = 10000 * R(8, 20), S = 52 * W;
      return { full:true, pc:2, text:`${N} is ${an(p.job)} on a salary of <b>${$c(S)}</b> a year.`,
        parts:withLabs([ P$("", `What is ${N}'s weekly pay?`, W, eq(`${$c(S)} ${DV} 52`, $c(W))),
                         P$("", `What is ${N}'s fortnightly pay?`, 2 * W, eq(`${$c(S)} ${DV} 26`, $c(2 * W))) ]) };
    }
    if(L === "mild" && i % 2){
      const W = 6000 * R(15, 40), S = 52 * W;
      return { full:true, pc:3, text:`${N} is ${an(p.job)} and is paid <b>${$c(W)}</b> a week.`,
        parts:withLabs([ P$("", "Find the yearly pay.", S, eq(`52 ${X} ${$c(W)}`, $c(S))),
                         P$("", "Find the fortnightly pay.", 2 * W, eq(`2 ${X} ${$c(W)}`, $c(2 * W))),
                         P$("", "Find the monthly pay. (Use the yearly pay.)", S / 12, eq(`${$c(S)} ${DV} 12`, $c(S / 12))) ]) };
    }
    if(L === "mild"){
      const W = 6000 * R(15, 40), S = 52 * W;
      return { full:true, pc:3, text:`${N} is ${an(p.job)} on a salary of <b>${$c(S)}</b> a year.`,
        parts:withLabs([ P$("", "Find the weekly pay.", W, eq(`${$c(S)} ${DV} 52`, $c(W))),
                         P$("", "Find the fortnightly pay.", 2 * W, eq(`${$c(S)} ${DV} 26`, $c(2 * W))),
                         P$("", "Find the monthly pay.", S / 12, eq(`${$c(S)} ${DV} 12`, $c(S / 12))) ]) };
    }
    if(L === "medium"){
      const v = i % 3;
      if(v === 0){
        const S = 100 * R(52000, 125000);
        return { full:true, pc:3, text:`${N} is ${an(p.job)} on a salary of <b>${$c(S)}</b> a year. Give each answer to the nearest cent.`,
          parts:withLabs([ P$("", "Find the weekly pay.", S / 52, eqm(`${$c(S)} ${DV} 52`, S / 52)),
                           P$("", "Find the fortnightly pay.", S / 26, eqm(`${$c(S)} ${DV} 26`, S / 26)),
                           P$("", "Find the monthly pay.", S / 12, eqm(`${$c(S)} ${DV} 12`, S / 12)) ]) };
      }
      if(v === 1){
        const M = 100 * R(4200, 9800), S = 12 * M;
        return { full:true, pc:2, text:`${N} is paid <b>${$c(M)}</b> a month.`,
          parts:withLabs([ P$("", `What is ${N}'s annual salary?`, S, eq(`12 ${X} ${$c(M)}`, $c(S))),
                           P$("", `What is ${N}'s weekly pay? Give your answer to the nearest cent.`, S / 52, eqm(`${$c(S)} ${DV} 52`, S / 52)) ]) };
      }
      const W = 6000 * R(15, 40), S = 52 * W;
      return { full:true, pc:3, text:`${N} is paid <b>${$c(W)}</b> a week. ${N} says, “A month is 4 weeks, so my monthly pay is 4 ${X} ${$c(W)}.”`,
        parts:withLabs([ P$("", `Find ${N}'s real monthly pay (find the year first).`, S / 12, `${eq(`52 ${X} ${$c(W)}`, $c(S))}; ${eq(`${$c(S)} ${DV} 12`, $c(S / 12))}.`, { work:2 }),
                         P$("", "Find 4 weeks' pay.", 4 * W, eq(`4 ${X} ${$c(W)}`, $c(4 * W))),
                         P$("", `How much does ${N}'s estimate fall short each month?`, S / 12 - 4 * W, eq(`${$c(S / 12)} − ${$c(4 * W)}`, $c(S / 12 - 4 * W))) ]) };
    }
    /* spicy */
    if(i % 2 === 0){
      const base = 100 * R(600, 950) * 100;
      const A = Math.round(base / 52 / 100 + R(-25, 25)) * 100, Bf = Math.round(base / 26 / 100 + R(-50, 50)) * 100, C = Math.round(base / 12 / 100 + R(-100, 100)) * 100;
      const ys = [52 * A, 26 * Bf, 12 * C], names = ["Offer A", "Offer B", "Offer C"];
      if(new Set(ys).size < 3) return qPeriods(L, i, o, used);
      const hi = ys.indexOf(Math.max(...ys)), lo = ys.indexOf(Math.min(...ys));
      return { full:true, pc:2, text:`${N} is offered three jobs. <b>Offer A</b> pays ${$c(A)} a week, <b>Offer B</b> pays ${$c(Bf)} a fortnight and <b>Offer C</b> pays ${$c(C)} a month.`,
        fig:(op, key) => tableHTML([["", "Offer A", "Offer B", "Offer C"], ["Pay", `${$c(A)} a week`, `${$c(Bf)} a fortnight`, `${$c(C)} a month`], ["Pay in a year", B($c(ys[0])), B($c(ys[1])), B($c(ys[2]))]], op, key),
        parts:withLabs([ P$("", "Find the yearly pay for Offer A.", ys[0], eq(`52 ${X} ${$c(A)}`, $c(ys[0]))),
                         P$("", "Find the yearly pay for Offer B.", ys[1], eq(`26 ${X} ${$c(Bf)}`, $c(ys[1]))),
                         P$("", "Find the yearly pay for Offer C.", ys[2], eq(`12 ${X} ${$c(C)}`, $c(ys[2]))),
                         P$("", `Which offer pays the most each year, and how much more is it than the offer that pays the least?`, ys[hi] - ys[lo], `${names[hi]}: ${eq(`${$c(ys[hi])} − ${$c(ys[lo])}`, $c(ys[hi] - ys[lo]))} more than ${names[lo]}.`, { ansLab:"Difference:", ans:`${names[hi]}, by ${$c(ys[hi] - ys[lo])}` }) ]) };
    }
    const S = 100 * R(55, 110) * 1000, rp = pick([2, 2.5, 3, 3.5, 4, 4.5, 5]), S2 = S * (1 + rp / 100);
    return { full:true, pc:3, text:`${N} earns a salary of <b>${$c(S)}</b> a year and is given a pay rise of <b>${pct(rp)}</b>.`,
      parts:withLabs([ P$("", "Find the new annual salary.", S2, `${eqm(`${pct(rp)} ${X} ${$c(S)}`, S * rp / 100)}, so ${eqm(`${$c(S)} + ${$c(S * rp / 100)}`, S2)}.`, { work:2 }),
                       P$("", "Find the new weekly pay, to the nearest cent.", S2 / 52, eqm(`${$c(S2)} ${DV} 52`, S2 / 52)),
                       P$("", "How much more is that each fortnight than before?", (S2 - S) / 26, eqm(`(${$c(S2)} − ${$c(S)}) ${DV} 26`, (S2 - S) / 26)) ]) };
  }

  /* =====================================================================
     D  PENALTY RATES — weekends and public holidays; an award's rate table
     ===================================================================== */
  function qPenalty(L, i, o, used){
    const p = person(used), N = p.name;
    if(L === "sweet"){
      const day = i % 2 ? "sun" : "sat", d = DAY[day], m = d.m, r = rateEven("sweet"), W = R(2, 8), hr = r * m;
      return { full:true, pc:2, text:`${N} works as ${an(p.job)} and earns <b>${$c(r)}</b> an hour. ${d.plural} pay <b>${MW[m]}</b>. ${N} works <b>${W} hours</b> on a ${d.name}.`,
        parts:withLabs([ P$("", `What is ${N}'s hourly rate on a ${d.name}?`, hr, eq(`${fh(m)} ${X} ${$c(r)}`, $c(hr))),
                         P$("", `How much does ${N} earn on the ${d.name}?`, W * hr, eq(`${W} ${X} ${$c(hr)}`, $c(W * hr))) ]) };
    }
    if(L === "mild"){
      const day = ["sat", "sun", "ph"][i % 3], d = DAY[day], m = d.m, r = rate("mild"), W = R(3, 8), P = W * m;
      return { full:true, pc:3, text:`${N} earns <b>${$c(r)}</b> an hour. ${d.plural} pay <b>${MW[m]}</b>. ${N} works <b>${W} hours</b> on a ${d.name}.`,
        parts:withLabs([ PN("", "How many paid hours is that?", P, "paid hours", eq(`${W} ${X} ${fh(m)}`, fh(P))),
                         P$("", `How much does ${N} earn?`, r * P, eqm(`${fh(P)} ${X} ${$c(r)}`, r * P)),
                         P$("", "How much more is that than the same hours on a weekday?", r * (P - W), eqm(`${$c(r * P)} − ${W} ${X} ${$c(r)}`, r * (P - W))) ]) };
    }
    if(L === "medium"){
      const ms = { sat:pick([1.25, 1.5]), sun:pick([1.5, 1.75, 2]), ph:pick([2.25, 2.5]) };
      const r = rate("medium"), W1 = R(3, 8), W2 = R(3, 7), P1 = W1 * ms.sat, P2 = W2 * ms.sun;
      const tbl = (op, key) => tableHTML([["Day", "Monday to Friday", "Saturday", "Sunday", "Public holiday"], ["Pay rate", "ordinary", MW[ms.sat], MW[ms.sun], MW[ms.ph]], ["Multiply by", mx(1), mx(ms.sat), mx(ms.sun), mx(ms.ph)]], op, key, "rates");
      return { full:true, pc:3, text:`${N} works as ${an(p.job)} under an award with these penalty rates. The ordinary rate is <b>${$c(r)}</b> an hour. This weekend ${N} works <b>${W1} hours</b> on Saturday and <b>${W2} hours</b> on Sunday.`,
        fig:tbl,
        parts:withLabs([ P$("", "Find the pay for Saturday.", r * P1, `${eq(`${W1} ${X} ${fh(ms.sat)}`, fh(P1))} paid hours; ${eqm(`${fh(P1)} ${X} ${$c(r)}`, r * P1)}.`),
                         P$("", "Find the pay for Sunday.", r * P2, `${eq(`${W2} ${X} ${fh(ms.sun)}`, fh(P2))} paid hours; ${eqm(`${fh(P2)} ${X} ${$c(r)}`, r * P2)}.`),
                         P$("", "Find the total pay for the weekend.", r * (P1 + P2), eqm(`${$c(r * P1)} + ${$c(r * P2)}`, r * (P1 + P2))) ]) };
    }
    /* spicy */
    if(i % 2 === 0){
      const r = rate("spicy");
      let a, b;
      for(let t = 0; t < 50; t++){ a = { W:R(5, 9), m:pick([1.25, 1.5]) }; b = { W:R(3, 7), m:pick([1.75, 2]) }; if(Math.abs(a.W * a.m - b.W * b.m) > .2) break; }
      const pa = r * a.W * a.m, pb = r * b.W * b.m, best = pa > pb ? "Saturday" : "Sunday";
      return { full:true, pc:3, text:`${N} earns <b>${$c(r)}</b> an hour and can take one extra shift: <b>${a.W} hours on Saturday</b> at ${MW[a.m]}, or <b>${b.W} hours on Sunday</b> at ${MW[b.m]}.`,
        parts:withLabs([ P$("", "Find the pay for the Saturday shift.", pa, eqm(`${a.W} ${X} ${fh(a.m)} ${X} ${$c(r)}`, pa)),
                         P$("", "Find the pay for the Sunday shift.", pb, eqm(`${b.W} ${X} ${fh(b.m)} ${X} ${$c(r)}`, pb)),
                         P$("", "Which shift pays more, and by how much?", Math.abs(pa - pb), `${best}: ${eqm(`${$c(Math.max(pa, pb))} − ${$c(Math.min(pa, pb))}`, Math.abs(pa - pb))}.`, { ans:`${best}, by ${$c(Math.abs(pa - pb))}` }) ]) };
    }
    const r = 4 * R(525, 1100), W = pick([4, 6, 8]), m = 2.5, hr = r * m, pay = hr * W;
    return { full:true, pc:3, text:`Public holidays pay <b>double time and a half</b>. ${N} was paid <b>${$c(pay)}</b> for <b>${W} hours</b> on a public holiday.`,
      parts:withLabs([ P$("", `What was ${N}'s public holiday hourly rate?`, hr, eq(`${$c(pay)} ${DV} ${W}`, $c(hr))),
                       P$("", `What is ${N}'s ordinary hourly rate?`, r, eq(`${$c(hr)} ${DV} 2½`, $c(r))),
                       PN("", "How many weekday hours would earn the same pay?", W * m, "hours", `${eq(`${W} ${X} 2½`, fh(W * m))} ordinary hours.`) ]) };
  }

  /* =====================================================================
     E  OVERTIME — one tier (time-and-a-half) or two (then double time); daily overtime
     ===================================================================== */
  function otParts(r, base, tiers, W){
    const sp = otSplit(W, base, tiers), parts = [P$("", `Find the pay for the ${base} ordinary hours.`, base * r, eqm(`${base} ${X} ${$c(r)}`, base * r))];
    sp.forEach(s => parts.push(P$("", `Find the pay for the ${plural(s.n, "hour")} at ${MW[s.m]}.`, s.n * s.m * r, eqm(`${s.n} ${X} ${fh(s.m)} ${X} ${$c(r)}`, s.n * s.m * r))));
    const tot = base * r + sp.reduce((t, s) => t + s.n * s.m * r, 0);
    parts.push(P$("", "Find the total pay for the week.", tot, eqm([base * r].concat(sp.map(s => s.n * s.m * r)).map($c).join(" + "), tot)));
    return { parts, tot };
  }
  function qOvertime(L, i, o, used){
    const p = person(used), N = p.name;
    const two = twoTier(L, o);
    if(L === "sweet" && !two){
      const r = rateEven("sweet"), base = 38, d = R(1, 4), W = base + d, hr = r * 1.5;
      return { full:true, pc:2, text:`${N} earns <b>${$c(r)}</b> an hour. ${otRule(base, TIER1())} ${N} works <b>${W} hours</b> this week.`,
        parts:withLabs([ P$("", "What is the overtime hourly rate?", hr, eq(`1½ ${X} ${$c(r)}`, $c(hr))),
                         P$("", "Find the pay for the 38 ordinary hours.", 38 * r, eq(`38 ${X} ${$c(r)}`, $c(38 * r))),
                         P$("", `Find the pay for the ${plural(d, "hour")} of overtime.`, d * hr, eq(`${d} ${X} ${$c(hr)}`, $c(d * hr))),
                         P$("", "Find the total pay for the week.", 38 * r + d * hr, eq(`${$c(38 * r)} + ${$c(d * hr)}`, $c(38 * r + d * hr))) ]) };
    }
    if(L !== "spicy" || i % 2){
      const r = L === "sweet" ? rateEven("sweet") : L === "mild" ? rate("mild") : rate("medium");
      const base = L === "mild" ? pick([38, 38, 40, 35]) : pick([38, 38, 40]);
      const tiers = two ? TIER2(L === "mild" ? 2 : pick([2, 3])) : TIER1();
      const d = two ? tiers[0].n + R(1, 4) : L === "mild" ? R(2, 6) : R(1, 7), W = base + d;
      const { parts } = otParts(r, base, tiers, W);
      return { full:true, pc:2, text:`${N} works as ${an(p.job)} and earns <b>${$c(r)}</b> an hour. ${otRule(base, tiers)} ${N} works <b>${W} hours</b> this week.`,
        parts:withLabs(parts) };
    }
    /* spicy: daily overtime from a table of hours */
    const r = rate("spicy"), days = ["Mon", "Tue", "Wed", "Thu", "Fri"], cap = 8;
    let hrs;
    do { hrs = days.map(() => R(12, 22) / 2); } while(hrs.filter(h => h > cap).length < 2 || hrs.filter(h => h <= cap).length < 1);
    const tiers = two ? TIER2(2) : TIER1();
    const rows = hrs.map(h => { const ord = Math.min(h, cap), sp = otSplit(h, cap, tiers); const o1 = (sp[0] || { n:0 }).n, o2 = (sp[1] || { n:0 }).n; return { h, ord, o1, o2, paid:ord + 1.5 * o1 + 2 * o2 }; });
    const tot = rows.reduce((t, x) => t + x.paid, 0);
    const T = [["Day"].concat(days, ["Total"]), ["Hours worked"].concat(hrs.map(fh), [""]), ["Ordinary hours"].concat(rows.map(x => B(fh(x.ord))), [""]),
      [two ? "Overtime ×1½" : "Overtime hours"].concat(rows.map(x => B(fh(x.o1))), [""])];
    if(two) T.push(["Overtime ×2"].concat(rows.map(x => B(fh(x.o2))), [""]));
    T.push(["Paid hours"].concat(rows.map(x => B(fh(x.paid))), [B(fh(tot))]));
    return { full:true, text:`${N} earns <b>${$c(r)}</b> an hour. Overtime is paid for any time over <b>${cap} hours in a day</b>: ${two ? "the first 2 hours of overtime at <b>time-and-a-half</b>, then <b>double time</b>" : "at <b>time-and-a-half</b>"}. Here are ${N}'s hours this week.`,
      fig:(op, key) => tableHTML(T, op, key, "sheet"),
      parts:withLabs([ PT("", "Complete the table.", "See the table.", rows.filter(x => x.h > cap).map(x => `${fh(x.h)} h: ${eq(`${fh(x.ord)} + ${fh(x.o1)} ${X} 1½${x.o2 ? ` + ${fh(x.o2)} ${X} 2` : ""}`, fh(x.paid))}`).join("; ") + ".", { lines:0 }),
                       PN("", "How many paid hours is that altogether?", tot, "paid hours", eq(rows.map(x => fh(x.paid)).join(" + "), fh(tot))),
                       P$("", `Find ${N}'s pay for the week.`, r * tot, eqm(`${fh(tot)} ${X} ${$c(r)}`, r * tot)) ]) };
  }

  /* =====================================================================
     F  TIMESHEETS — hours given; or start, finish and break; a payslip
     ===================================================================== */
  function qSheet(L, i, o, used){
    const p = person(used), N = p.name, r = L === "sweet" ? rateEven("sweet") : rate(L);
    const WD = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    const nW = L === "sweet" ? 3 : R(2, 3);
    let days = shuffle(WD).slice(0, nW).sort((a, b) => WD.indexOf(a) - WD.indexOf(b)).map(d => ({ d, type:"wk" }));
    days.push({ d:"Sat", type:"sat" });
    if(L !== "sweet" && (L === "spicy" || Math.random() < .5)) days.push({ d:"Sun", type:"sun" });
    if(L === "spicy" && Math.random() < .6) days[0].type = "ph";
    const times = L === "medium" || L === "spicy";
    days.forEach(x => {
      if(times){ const t = shiftTimes(L, x.type === "wk" ? 9 : 7); Object.assign(x, t); }
      else x.hours = L === "sweet" ? (x.type === "sat" ? pick([2, 4, 6]) : R(4, 8)) : (x.type === "wk" ? R(4, 8) + (Math.random() < .4 ? .5 : 0) : R(3, 7));
      x.m = DAY[x.type].m; x.paid = x.hours * x.m;
    });
    const tot = days.reduce((t, x) => t + x.paid, 0), pay = r * tot;
    const dname = x => x.type === "ph" ? `${x.d} (PH)` : x.d;
    const T = [["Day"].concat(days.map(dname), ["Total"])];
    if(times){
      T.push(["Start"].concat(days.map(x => tm(x.start)), [""]), ["Finish"].concat(days.map(x => tm(x.finish)), [""]), ["Unpaid break"].concat(days.map(x => `${x.brk} min`), [""]),
        ["Hours worked"].concat(days.map(x => B(fh(x.hours))), [""]));
    } else T.push(["Hours worked"].concat(days.map(x => fh(x.hours)), [""]));
    T.push(["Rate"].concat(days.map(x => mx(x.m)), [""]), ["Paid hours"].concat(days.map(x => B(fh(x.paid))), [B(fh(tot))]));
    const rule = L === "sweet" ? "Saturdays are paid at <b>time-and-a-half</b>." : `Saturdays are paid at <b>time-and-a-half</b>, Sundays at <b>double time</b>${L === "spicy" ? " and public holidays (PH) at <b>double time and a half</b>" : ""}.`;
    const parts = [];
    if(times) parts.push(PT("", "Complete the hours worked for each day.", days.map(x => `${x.d} ${fh(x.hours)} h`).join(", "), days.map(x => `${x.d}: ${timesWhy(x)}`).join(" "), { lines:0 }));
    parts.push(PT("", "Complete the paid hours row.", days.map(x => `${x.d} ${fh(x.paid)}`).join(", "), days.filter(x => x.m !== 1).map(x => eq(`${fh(x.hours)} ${X} ${fh(x.m)}`, fh(x.paid))).join("; ") + ".", { lines:0 }));
    parts.push(PN("", "Find the total paid hours.", tot, "paid hours", eq(days.map(x => fh(x.paid)).join(" + "), fh(tot))));
    parts.push(P$("", `Find ${N}'s gross pay for the week.`, pay, eqm(`${fh(tot)} ${X} ${$c(r)}`, pay)));
    if(L === "spicy"){
      const tax = 100 * Math.round(Math.round(pay) / 100 * pick([.12, .14, .15, .17, .19]));
      parts.push(P$("", `${N}'s employer withholds <b>${$c(tax)}</b> in tax. Find the net pay.`, Math.round(pay) - tax, eq(`${$c(pay)} − ${$c(tax)}`, $c(Math.round(pay) - tax))));
    }
    return { full:true, pc:times ? 2 : 2, text:`${N} works as ${an(p.job)} and earns <b>${$c(r)}</b> an hour. ${rule} Here is ${N}'s timesheet for the week.`,
      fig:(op, key) => tableHTML(T, op, key, "sheet"), parts:withLabs(parts) };
  }

  /* =====================================================================
     G  LINEAR GRAPHS — pay against hours (or weeks): read, draw, compare, the overtime bend
     Every value asked for sits on a grid line, or is stated.
     ===================================================================== */
  const GW = 98, GH = 78;     /* graph box in mm (beside the parts) */
  function qGraph(L, i, o, used){
    const p = person(used), N = p.name;
    if(L === "sweet"){
      const r = pick([20, 25, 30, 40]), h1 = pick([3, 4, 6, 7, 9]), h2 = pick([2, 5, 8].filter(v => v !== h1));
      const g = { xMax:10, xUnit:1, yMax:10 * r, yUnit:r, yEvery:2, xName:"Hours worked", yName:"Pay ($)", fy:fy$, wmm:GW, hmm:GH, lines:[{ pts:[[0, 0], [10, 10 * r]] }] };
      return { full:true, side:true, text:`The graph shows ${N}'s pay for working up to 10 hours.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ P$("", `How much does ${N} earn for ${h1} hours?`, 100 * r * h1, `Read up from ${h1} hours: ${eq(`${h1} ${X} ${fy$(r)}`, fy$(r * h1))}.`),
          PN("", `How many hours does ${N} work to earn <b>${fy$(r * h2)}</b>?`, h2, "hours", `Read across from ${fy$(r * h2)}: ${eq(`${fy$(r * h2)} ${DV} ${fy$(r)}`, String(h2))}.`),
          P$("", `What is ${N}'s hourly rate?`, 100 * r, `${eq(`${fy$(10 * r)} ${DV} 10`, fy$(r))} an hour (the gradient of the line).`),
          P$("", `How much would ${N} earn for 20 hours? (Past the end of the graph.)`, 100 * r * 20, `${eq(`2 ${X} ${fy$(10 * r)}`, fy$(20 * r))}.`) ]) };
    }
    if(L === "mild"){
      const r = pick([18, 22, 24, 26, 28, 32, 35, 45]), xs = [0, 2, 4, 6, 8, 10];
      const yU = [10, 20, 25, 40, 50].find(u => 10 * r / u <= 14), yMax = Math.ceil(10 * r / yU) * yU;
      const g = { xMax:10, xUnit:1, yMax, yUnit:yU, yEvery:2, xName:"Hours worked (h)", yName:"Pay, P ($)", fy:fy$, wmm:GW, hmm:GH,
        lines:[{ pts:[[0, 0], [10, 10 * r]], keyOnly:true }], dots:xs.map(x => Object.assign([x, x * r], { keyOnly:true })) };
      return { full:true, side:true, text:`${N} earns <b>${fy$(r)}</b> an hour. The pay for <i>h</i> hours is <i>P</i> = ${r}<i>h</i>.`,
        fig:(op, key) => graphSVG(g, op, key),
        tbl:(op, key) => tableHTML([["<i>h</i> (hours)"].concat(xs.map(String)), ["<i>P</i> ($)"].concat(xs.map(x => x === 0 ? "0" : B(String(x * r))))], op, key),
        parts:withLabs([ PT("", "Complete the table of values.", xs.map(x => `${x} → ${fy$(x * r)}`).join(", "), xs.slice(1).map(x => eq(`${x} ${X} ${r}`, String(x * r))).join("; ") + ".", { lines:0 }),
          PT("", "Plot the points and join them with a straight line.", "A straight line through the origin.", `It passes through (10, ${10 * r}).`, { lines:0 }),
          P$("", "What is the gradient of the line? What does it mean?", 100 * r, `${eq(`${10 * r} ${DV} 10`, String(r))}: the pay rises ${fy$(r)} for every hour, the hourly rate.`, { ans:`${$c(100 * r)} per hour, the hourly rate`, lines:1 }),
          P$("", `Use the line to find the pay for 7½ hours.`, 100 * r * 7.5, `${eq(`7½ ${X} ${fy$(r)}`, $c(100 * r * 7.5))}.`) ]) };
    }
    if(L === "medium" && i % 2 === 0){
      const r = pick([20, 30, 40]), h = pick([4, 6, 8]);
      const g = { xMax:10, xUnit:1, yMax:15 * r, yUnit:r, yEvery:3, xName:"Hours worked", yName:"Pay ($)", fy:fy$, wmm:GW, hmm:GH + 6,
        lines:[{ pts:[[0, 0], [10, 15 * r]], col:"#ea580c", name:"A", nameAt:[9.3, 15 * r * .93 + r * .9] }, { pts:[[0, 0], [10, 10 * r]], col:COL.pay, name:"B", nameAt:[9.8, 10 * r - r * .9] }] };
      return { full:true, side:true, text:`${N} is paid <b>${fy$(r)}</b> an hour on weekdays and <b>time-and-a-half</b> on Saturdays. One line shows weekday pay and the other shows Saturday pay.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ PT("", "Which line shows Saturday pay? Explain.", "Line A.", `It is steeper: each hour earns ${eq(`1½ ${X} ${fy$(r)}`, fy$(1.5 * r))}, more than ${fy$(r)}.`, { lines:1 }),
          P$("", `How much does ${N} earn for ${h} hours on a Saturday?`, 100 * 1.5 * r * h, eq(`${h} ${X} ${fy$(1.5 * r)}`, fy$(1.5 * r * h))),
          P$("", `How much more is that than ${h} hours on a weekday?`, 100 * .5 * r * h, eq(`${fy$(1.5 * r * h)} − ${fy$(r * h)}`, fy$(.5 * r * h))),
          PT("", "Find the gradient of each line.", `A: ${fy$(1.5 * r)} per hour; B: ${fy$(r)} per hour`, `${eq(`${15 * r} ${DV} 10`, String(1.5 * r))}; ${eq(`${10 * r} ${DV} 10`, String(r))}.`, { lines:1, ansLab:"" }) ]) };
    }
    if(L === "medium"){
      const w = pick([800, 1000, 1200, 1500]), yU = 4 * w, k1 = pick([3, 5, 9]), k2 = pick([2, 6, 10].filter(v => v !== k1));
      const g = { xMax:52, xUnit:4, xEvery:1, yMax:13 * yU, yUnit:yU, yEvery:2, xName:"Weeks", yName:"Earned ($)", fy:fy$, wmm:GW, hmm:GH, lines:[{ pts:[[0, 0], [52, 52 * w]] }] };
      return { full:true, side:true, text:`${N} is ${an(person(used, true).job)} on a salary. The graph shows how much ${N} has earned after each week of the year.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ P$("", `How much has ${N} earned after ${4 * k1} weeks?`, 100 * 4 * k1 * w, `Read up from ${4 * k1} weeks: ${eq(`${4 * k1} ${X} ${fy$(w)}`, fy$(4 * k1 * w))}.`),
          PN("", `After how many weeks has ${N} earned <b>${fy$(4 * k2 * w)}</b>?`, 4 * k2, "weeks", `${eq(`${fy$(4 * k2 * w)} ${DV} ${fy$(w)}`, String(4 * k2))}.`),
          P$("", `What is ${N}'s weekly pay? (Find the gradient.)`, 100 * w, `${eq(`${fy$(4 * w)} ${DV} 4`, fy$(w))} a week.`),
          P$("", `What is ${N}'s annual salary?`, 100 * 52 * w, eq(`52 ${X} ${fy$(w)}`, fy$(52 * w))) ]) };
    }
    /* spicy: the overtime bend (base 40), or a salary against a wage */
    const r = pick([20, 30, 40]), base = 40, yU = 5 * r;
    const wage = [[0, 0], [base, base * r], [50, base * r + 15 * r]];
    if(i % 2 === 0){
      const g = { xMax:50, xUnit:5, xEvery:1, yMax:12 * yU, yUnit:yU, yEvery:2, xName:"Hours worked", yName:"Pay ($)", fy:fy$, wmm:GW, hmm:GH, lines:[{ pts:wage }] };
      return { full:true, side:true, text:`The graph shows ${N}'s pay for a week. Overtime is paid after ${base} hours.`,
        fig:(op, key) => graphSVG(g, op, key),
        parts:withLabs([ P$("", `Use the graph to find ${N}'s ordinary hourly rate.`, 100 * r, `${base} hours earn ${fy$(base * r)}: ${eq(`${fy$(base * r)} ${DV} ${base}`, fy$(r))}.`),
          P$("", `How much does ${N} earn for 50 hours?`, 100 * (base * r + 15 * r), `Read up from 50 hours: ${fy$(base * r + 15 * r)}.`),
          PT("", "Find the overtime hourly rate. What kind of overtime is it?", `${fy$(1.5 * r)} an hour: time-and-a-half`, `${eq(`(${fy$(base * r + 15 * r)} − ${fy$(base * r)}) ${DV} 10`, fy$(1.5 * r))}, and ${eq(`${fy$(1.5 * r)} ${DV} ${fy$(r)}`, "1½")}.`, { lines:1, ansLab:"" }),
          P$("", `How much does ${N} earn for 45 hours?`, 100 * (base * r + 7.5 * r), eq(`${fy$(base * r)} + 5 ${X} ${fy$(1.5 * r)}`, fy$(base * r + 7.5 * r))) ]) };
    }
    const S = 47.5 * r, Y = 52 * S, hLo = 38;
    const g = { xMax:50, xUnit:5, xEvery:1, yMax:12 * yU, yUnit:yU, yEvery:2, xName:"Hours worked in a week", yName:"Pay for the week ($)", fy:fy$, wmm:GW, hmm:GH,
      lines:[{ pts:wage, col:COL.pay, name:"Job B", nameAt:[49, base * r + 15 * r + yU * .8], anchor:"end" }, { pts:[[0, S], [50, S]], col:"#b45309", name:"Job A", nameAt:[1, S + yU * .55], anchor:"start" }] };
    return { full:true, side:true, text:`<b>Job A</b> pays a salary of <b>${fy$(Y)}</b> a year. <b>Job B</b> pays <b>${fy$(r)}</b> an hour, with time-and-a-half after ${base} hours. The graph shows the pay for one week.`,
      fig:(op, key) => graphSVG(g, op, key),
      parts:withLabs([ P$("", "Show that Job A pays the amount shown each week.", 100 * S, eq(`${fy$(Y)} ${DV} 52`, fy$(S)), { ansLab:"" }),
        PN("", "For how many hours a week do the two jobs pay the same?", 45, "hours", `The lines cross at 45 hours: ${eq(`${fy$(base * r)} + 5 ${X} ${fy$(1.5 * r)}`, fy$(S))}.`),
        P$("", `Which job pays more for a ${hLo}-hour week, and by how much?`, 100 * (S - hLo * r), `Job A: ${eq(`${fy$(S)} − ${hLo} ${X} ${fy$(r)}`, fy$(S - hLo * r))}.`, { ans:`Job A, by ${$c(100 * (S - hLo * r))}` }),
        P$("", "Which job pays more for a 50-hour week, and by how much?", 100 * (base * r + 15 * r - S), `Job B: ${eq(`${fy$(base * r + 15 * r)} − ${fy$(S)}`, fy$(base * r + 15 * r - S))}.`, { ans:`Job B, by ${$c(100 * (base * r + 15 * r - S))}` }) ]) };
  }

  /* =====================================================================
     H  SALARY OR WAGE? — two jobs side by side
     ===================================================================== */
  function qCompare(L, i, o, used){
    const p = person(used), N = p.name;
    const jobT = (rowsA, rowsB) => (op, key) => tableHTML([["", "Job A", "Job B"]].concat(rowsA.map((a, k) => [a[0], a[1], rowsB[k]])), op, key, "jobs");
    if(L === "sweet"){
      const r = 100 * R(24, 36), hrs = 38, wA = 100 * (r / 100 * hrs + 10 * R(-6, 6) + (R(0, 1) ? 5 : 0));
      if(Math.abs(wA - r * hrs) < 1) return qCompare(L, i, o, used);
      const wB = r * hrs, more = wA > wB ? "Job A" : "Job B", diff = Math.abs(wA - wB);
      return { full:true, pc:3, text:`${N} is choosing between two jobs.`,
        fig:jobT([["Pay", `${$c(wA)} a week`], ["Hours", "38 hours a week"]], [`${$c(r)} an hour`, "38 hours a week"]),
        parts:withLabs([ P$("", "How much does Job B pay for a 38-hour week?", wB, eq(`38 ${X} ${$c(r)}`, $c(wB))),
          P$("", "Which job pays more each week, and by how much?", diff, `${more}: ${eq(`${$c(Math.max(wA, wB))} − ${$c(Math.min(wA, wB))}`, $c(diff))}.`, { ans:`${more}, by ${$c(diff)}` }),
          P$("", "How much more is that over a year?", 52 * diff, eq(`52 ${X} ${$c(diff)}`, $c(52 * diff))) ]) };
    }
    if(L === "mild"){
      const W = 6000 * R(16, 30), S = 52 * W, r = 50 * R(42, 76), wB = r * 38;
      if(Math.abs(W - wB) < 1) return qCompare(L, i, o, used);
      const more = W > wB ? "Job A" : "Job B", diff = Math.abs(W - wB) * 52;
      return { full:true, pc:3, text:`${N} is offered two jobs, each for 38 hours a week.`,
        fig:jobT([["Pay", `${$c(S)} a year (salary)`], ["Hours", "38 hours a week"]], [`${$c(r)} an hour (wage)`, "38 hours a week"]),
        parts:withLabs([ P$("", "Find the weekly pay for Job A.", W, eq(`${$c(S)} ${DV} 52`, $c(W))),
          P$("", "Find the weekly pay for Job B.", wB, eq(`38 ${X} ${$c(r)}`, $c(wB))),
          P$("", "Which job pays more in a year, and by how much?", diff, `${more}: ${eq(`52 ${X} (${$c(Math.max(W, wB))} − ${$c(Math.min(W, wB))})`, $c(diff))}.`, { ans:`${more}, by ${$c(diff)}` }) ]) };
    }
    const r = L === "medium" ? rate("medium") : 200 * R(12, 26), base = 38;
    if(L === "medium"){
      const W = base + R(3, 8), S = 100 * R(58000, 98000), wk = S / 52, wB = r * paidOT(W, base, TIER1());
      const more = wk > wB ? "Job A" : "Job B";
      return { full:true, pc:2, text:`${N} is offered two jobs. In Job B, ${N} would usually work <b>${W} hours</b> a week.`,
        fig:jobT([["Pay", `${$c(S)} a year (salary)`], ["Hours", "38 hours a week, no overtime"]], [`${$c(r)} an hour (wage)`, "38 ordinary hours, then time-and-a-half"]),
        parts:withLabs([ P$("", "Find the weekly pay for Job A, to the nearest cent.", wk, eqm(`${$c(S)} ${DV} 52`, wk)),
          P$("", `Find the pay for ${W} hours in Job B.`, wB, `${eq(`38 + ${W - base} ${X} 1½`, fh(paidOT(W, base, TIER1())))} paid hours; ${eqm(`${fh(paidOT(W, base, TIER1()))} ${X} ${$c(r)}`, wB)}.`, { work:2 }),
          P$("", "Which job pays more each week, and by how much?", Math.abs(wk - wB), `${more}: ${eqm(`${$c(Math.max(wk, wB))} − ${$c(Math.min(wk, wB))}`, Math.round(Math.max(wk, wB)) - Math.round(Math.min(wk, wB)))}.`, { ans:`${more}, by ${$c(Math.round(Math.max(wk, wB)) - Math.round(Math.min(wk, wB)))}` }),
          PT("", "Give one reason someone might choose the job that pays less.", "e.g. the salary is the same every week; fewer hours; more time off.", "Any sensible reason, such as steady pay, shorter hours or job security.", { lines:2 }) ]) };
    }
    /* spicy: where do they pay the same? (every other question, the Medium comparison) */
    if(i % 2) return qCompare("medium", i, o, used);
    const cross = base + R(2, 8), wk = r * paidOT(cross, base, TIER1()), S = 52 * wk, W2 = base + R(0, 1);
    return { full:true, pc:2, text:`<b>Job A</b> pays a salary of <b>${$c(S)}</b> a year. <b>Job B</b> pays <b>${$c(r)}</b> an hour, with time-and-a-half after 38 hours.`,
      fig:jobT([["Pay", `${$c(S)} a year`], ["Overtime", "none"]], [`${$c(r)} an hour`, "time-and-a-half after 38 h"]),
      parts:withLabs([ P$("", "Find the weekly pay for Job A.", wk, eq(`${$c(S)} ${DV} 52`, $c(wk))),
        P$("", `Find the pay for ${W2} hours in Job B.`, r * paidOT(W2, base, TIER1()), eqm(`${fh(paidOT(W2, base, TIER1()))} ${X} ${$c(r)}`, r * paidOT(W2, base, TIER1()))),
        PN("", "How many hours a week would Job B need for the same pay as Job A?", cross, "hours", `${eq(`${$c(wk)} ${DV} ${$c(r)}`, fh(paidOT(cross, base, TIER1())))} paid hours. Past 38, each hour is 1½ paid hours: ${eq(`38 + (${fh(paidOT(cross, base, TIER1()))} − 38) ${DV} 1½`, String(cross))}.`, { work:3 }),
        PT("", "Give one reason someone might choose the salary.", "e.g. the same pay every week, paid leave, no need to work overtime.", "Any sensible reason.", { lines:2 }) ]) };
  }

  /* =====================================================================
     I  WORKING BACKWARDS — the hours, the rate, the ordinary rate
     ===================================================================== */
  function qBack(L, i, o, used){
    const p = person(used), N = p.name;
    const kinds = { sweet:["hours", "rate"], mild:["satHours", "ordRate", "save", "hours"], medium:["fortRate", "monthSal", "otHours", "fortSal"], spicy:["ot2Hours", "otRate", "sunHours", "otHours"] }[L];
    const k = kinds[i % kinds.length];
    const one = (text, part) => ({ text, parts:withLabs([part]) });
    if(k === "hours"){ const r = L === "sweet" ? 100 * R(18, 32) : rate("mild"), H = R(L === "sweet" ? 4 : 6, L === "sweet" ? 12 : 30), pay = r * H;
      return one(`${N} earns <b>${$c(r)}</b> an hour and was paid <b>${$c(pay)}</b> last week. How many hours did ${N} work?`, PN("", "", H, "hours", eq(`${$c(pay)} ${DV} ${$c(r)}`, String(H)), { ansLab:"Hours =" })); }
    if(k === "rate"){ const r = 100 * R(18, 32), H = pick([5, 6, 8, 10, 20, 25, 30, 40]), pay = r * H;
      return one(`${N} was paid <b>${$c(pay)}</b> for <b>${H} hours</b> of work. What is ${N}'s hourly rate?`, P$("", "", r, eq(`${$c(pay)} ${DV} ${H}`, $c(r)), { ansLab:"Rate =", unit:"an hour" })); }
    if(k === "satHours"){ const r = rateEven("mild"), W = R(3, 8), pay = r * 1.5 * W;
      return one(`Saturdays pay <b>time-and-a-half</b>. ${N} earns <b>${$c(r)}</b> an hour and was paid <b>${$c(pay)}</b> for a Saturday shift. How long was the shift?`, PN("", "", W, "hours", `Saturday rate: ${eq(`1½ ${X} ${$c(r)}`, $c(1.5 * r))}; ${eq(`${$c(pay)} ${DV} ${$c(1.5 * r)}`, String(W))}.`, { ansLab:"Hours =", work:2 })); }
    if(k === "ordRate"){ const r = rate("mild"), day = pick(["sun", "ph"]), m = DAY[day].m, W = pick([4, 6, 8]), pay = r * m * W;
      return one(`${DAY[day].plural} pay <b>${MW[m]}</b>. ${N} was paid <b>${$c(pay)}</b> for <b>${W} hours</b> on a ${DAY[day].name}. What is ${N}'s ordinary hourly rate?`, P$("", "", r, `${eq(`${W} ${X} ${fh(m)}`, fh(W * m))} paid hours; ${eq(`${$c(pay)} ${DV} ${fh(W * m)}`, $c(r))}.`, { ansLab:"Rate =", unit:"an hour", work:2 })); }
    if(k === "save"){ const wk = 100 * R(18, 45), goal = 100 * R(8, 30) * 50, n = Math.ceil(goal / wk);
      if(goal % wk === 0) return qBack(L, i, o, used);
      return one(`${N} saves <b>${$c(wk)}</b> of each week's pay. How many weeks will it take to save <b>${$c(goal)}</b>?`, PN("", "", n, "weeks", `After ${n - 1} weeks: ${eq(`${n - 1} ${X} ${$c(wk)}`, $c((n - 1) * wk))}, not enough. After ${n} weeks: ${eq(`${n} ${X} ${$c(wk)}`, $c(n * wk))}.`, { ansLab:"Weeks =", work:2 })); }
    if(k === "fortRate"){ const r = rate("medium"), f = 76 * r;
      return one(`${N} works 38 hours a week and is paid <b>${$c(f)}</b> a fortnight. What is ${N}'s hourly rate?`, P$("", "", r, `A fortnight is ${eq(`2 ${X} 38`, "76")} hours; ${eq(`${$c(f)} ${DV} 76`, $c(r))}.`, { ansLab:"Rate =", unit:"an hour", work:2 })); }
    if(k === "monthSal"){ const M = 100 * R(4300, 9900);
      return one(`${N}'s monthly pay is <b>${$c(M)}</b>. What is ${N}'s annual salary?`, P$("", "", 12 * M, eq(`12 ${X} ${$c(M)}`, $c(12 * M)), { ansLab:"Salary =" })); }
    if(k === "fortSal"){ const f = 100 * R(1900, 4600);
      return one(`${N} is paid <b>${$c(f)}</b> a fortnight. What is ${N}'s annual salary?`, P$("", "", 26 * f, eq(`26 ${X} ${$c(f)}`, $c(26 * f)), { ansLab:"Salary =" })); }
    if(k === "otHours"){ const r = L === "medium" ? rate("mild") : rate("spicy"), d = 2 * R(1, 4), W = 38 + d, pay = r * (38 + 1.5 * d);
      return one(`${N} earns <b>${$c(r)}</b> an hour, with time-and-a-half after 38 hours. Last week ${N} was paid <b>${$c(pay)}</b>. How many hours did ${N} work?`,
        PN("", "", W, "hours", `${eq(`${$c(pay)} − 38 ${X} ${$c(r)}`, $c(pay - 38 * r))} for overtime; ${eq(`${$c(pay - 38 * r)} ${DV} ${$c(1.5 * r)}`, String(d))} overtime hours; ${eq(`38 + ${d}`, String(W))}.`, { ansLab:"Hours =", work:3 })); }
    if(k === "ot2Hours"){ const r = rate("spicy"), d = 2 + R(1, 4), W = 38 + d, pay = r * paidOT(W, 38, TIER2(2));
      return one(`${N} earns <b>${$c(r)}</b> an hour. After 38 hours, the first 2 hours are paid at time-and-a-half, then double time. Last week ${N} was paid <b>${$c(pay)}</b>. How many hours did ${N} work?`,
        PN("", "", W, "hours", `${eq(`${$c(pay)} − 38 ${X} ${$c(r)} − 2 ${X} 1½ ${X} ${$c(r)}`, $c(pay - 41 * r))} at double time; ${eq(`${$c(pay - 41 * r)} ${DV} ${$c(2 * r)}`, String(d - 2))} hours; ${eq(`38 + 2 + ${d - 2}`, String(W))}.`, { ansLab:"Hours =", work:3 })); }
    if(k === "otRate"){ const r = rate("spicy"), d = 2 * R(1, 4), P = 38 + 1.5 * d, pay = r * P;
      return one(`${N} worked <b>${38 + d} hours</b> last week, with time-and-a-half after 38 hours, and was paid <b>${$c(pay)}</b>. What is ${N}'s ordinary hourly rate?`,
        P$("", "", r, `${eq(`38 + ${d} ${X} 1½`, fh(P))} paid hours; ${eq(`${$c(pay)} ${DV} ${fh(P)}`, $c(r))}.`, { ansLab:"Rate =", unit:"an hour", work:3 })); }
    /* sunHours: a week of weekday hours plus a Sunday; find the Sunday hours */
    const r = rate("spicy"), wd = R(16, 30), su = R(3, 8), pay = r * (wd + 2 * su);
    return one(`${N} earns <b>${$c(r)}</b> an hour, and Sundays pay double time. Last week ${N} worked <b>${wd} hours</b> on weekdays and some hours on Sunday, and was paid <b>${$c(pay)}</b>. How many hours did ${N} work on Sunday?`,
      PN("", "", su, "hours", `${eq(`${$c(pay)} − ${wd} ${X} ${$c(r)}`, $c(pay - wd * r))} for Sunday; ${eq(`${$c(pay - wd * r)} ${DV} ${$c(2 * r)}`, String(su))}.`, { ansLab:"Hours =", work:3 }));
  }

  /* =====================================================================
     J  SPOT THE MISTAKE — the slips the teaching tool is built to prevent
     ===================================================================== */
  const MKINDS = [["rateAdd", 0], ["sunAdd", 0], ["sal48", 1], ["month4", 1], ["otAll", 1], ["breakNot", 2], ["timeDec", 2], ["fort24", 2], ["tier2All", 3], ["paidDiv", 3]];
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  function qMistake(L, i, o, used){
    const p = person(used), N = p.name, lv = LVI[L];
    const pool = MKINDS.filter(m => m[1] <= lv).map(m => m[0]), fresh = MKINDS.filter(m => m[1] === lv).map(m => m[0]);
    if(!used.mk || !used.mk.length) used.mk = shuffle(pool);
    let k = i % 2 === 0 && fresh.length ? pick(fresh) : used.mk.pop();
    if(used.has("mk:" + k)){ const alt = pool.find(x => !used.has("mk:" + x)); if(alt) k = alt; }
    used.add("mk:" + k);
    let intro, work, fix, right;
    if(k === "rateAdd"){ const r = rateEven(L === "sweet" ? "sweet" : "mild"), W = R(3, 8);
      intro = `Saturdays pay time-and-a-half. ${N} earns ${$c(r)} an hour and worked out the pay for ${W} hours on a Saturday:`;
      work = `${$c(r)} + $1.50 = ${$c(r + 150)} an hour<br>${W} ${X} ${$c(r + 150)} = ${$c(W * (r + 150))}`;
      fix = "Time-and-a-half means 1½ times the hourly rate, not $1.50 more.";
      right = P$("", "Find the correct pay.", W * 1.5 * r, `${eq(`1½ ${X} ${$c(r)}`, $c(1.5 * r))}; ${eq(`${W} ${X} ${$c(1.5 * r)}`, $c(W * 1.5 * r))}.`); }
    else if(k === "sunAdd"){ const r = rate(L === "sweet" ? "sweet" : "mild"), W = R(3, 8);
      intro = `Sundays pay double time. ${N} earns ${$c(r)} an hour and worked out the pay for ${W} hours on a Sunday:`;
      work = `${W} + 2 = ${W + 2} paid hours<br>${W + 2} ${X} ${$c(r)} = ${$c((W + 2) * r)}`;
      fix = `Double time multiplies the hours by 2: ${W} hours worked are ${2 * W} paid hours, not ${W + 2}.`;
      right = P$("", "Find the correct pay.", 2 * W * r, eq(`${2 * W} ${X} ${$c(r)}`, $c(2 * W * r))); }
    else if(k === "sal48"){ const W = 6000 * R(15, 40), S = 52 * W;
      intro = `${N} is on a salary of ${$c(S)} a year and worked out the weekly pay like this:`;
      work = `12 ${X} 4 = 48 weeks in a year<br>${$c(S)} ${DV} 48 = ${$c(S / 48)} a week`;
      fix = "A year is 52 weeks, not 12 × 4 = 48 (a month is a little more than 4 weeks).";
      right = P$("", "Find the correct weekly pay.", W, eq(`${$c(S)} ${DV} 52`, $c(W))); }
    else if(k === "month4"){ const W = 6000 * R(15, 40), S = 52 * W;
      intro = `${N} is paid ${$c(W)} a week and worked out the monthly pay like this:`;
      work = `4 ${X} ${$c(W)} = ${$c(4 * W)} a month`;
      fix = "A month is not 4 weeks: it is 52 ÷ 12 = 4⅓ weeks. Find the year first, then divide by 12.";
      right = P$("", "Find the correct monthly pay.", S / 12, `${eq(`52 ${X} ${$c(W)}`, $c(S))}; ${eq(`${$c(S)} ${DV} 12`, $c(S / 12))}.`, { work:2 }); }
    else if(k === "otAll"){ const r = rate(L === "mild" ? "mild" : "medium"), d = R(2, 6), W = 38 + d;
      intro = `${N} earns ${$c(r)} an hour, with time-and-a-half after 38 hours. For a ${W}-hour week, ${N} wrote:`;
      work = `1½ ${X} ${$c(r)} = ${$c(1.5 * r)}<br>${W} ${X} ${$c(1.5 * r)} = ${$c(W * 1.5 * r)}`;
      fix = `Only the ${d} hours after 38 are overtime. The first 38 hours are paid at ${$c(r)}.`;
      right = P$("", "Find the correct pay.", r * (38 + 1.5 * d), eqm(`38 ${X} ${$c(r)} + ${d} ${X} ${$c(1.5 * r)}`, r * (38 + 1.5 * d)), { work:2 }); }
    else if(k === "breakNot"){ const r = rate("medium"), t = shiftTimes("medium"), all = (t.finish - t.start) / 60;
      intro = `${N} earns ${$c(r)} an hour and worked from ${tm(t.start)} to ${tm(t.finish)} with a ${t.brk}-minute unpaid break. ${N} wrote:`;
      work = `${tm(t.start)} to ${tm(t.finish)} is ${fh(all)} hours<br>${fh(all)} ${X} ${$c(r)} = ${$c(all * r)}`;
      fix = `The ${t.brk}-minute break is unpaid, so it must be taken away: ${fh(t.hours)} hours.`;
      right = P$("", "Find the correct pay.", t.hours * r, eqm(`${fh(t.hours)} ${X} ${$c(r)}`, t.hours * r)); }
    else if(k === "timeDec"){ const r = rate("medium");
      let s, f, wrong, hrs;
      for(let t = 0; t < 200; t++){ s = 60 * R(7, 10) + pick([15, 45]); f = 60 * R(14, 17) + pick([15, 45]); hrs = (f - s) / 60;
        wrong = Math.round(((Math.floor(f / 60) + (f % 60) / 100) - (Math.floor(s / 60) + (s % 60) / 100)) * 100) / 100; if(Math.abs(wrong - hrs) > .01) break; }
      const sH = Math.floor(s / 60), sM = s % 60, fH = Math.floor(f / 60), fM = f % 60;
      intro = `${N} earns ${$c(r)} an hour and worked from ${tm(s)} to ${tm(f)} with no break. ${N} wrote:`;
      work = `${fH - 12}.${String(fM).padStart(2, "0")} + 12 − ${sH}.${String(sM).padStart(2, "0")} = ${wrong} hours<br>${wrong} ${X} ${$c(r)} = ${$c(wrong * r)}`;
      fix = `Hours and minutes are not decimals: ${sH}:${String(sM).padStart(2, "0")} is not ${sH}.${String(sM).padStart(2, "0")} hours. From ${tm(s)} to ${tm(f)} is ${hm(f - s)} = ${fh(hrs)} hours.`;
      right = P$("", "Find the correct pay.", hrs * r, eqm(`${fh(hrs)} ${X} ${$c(r)}`, hrs * r)); }
    else if(k === "fort24"){ const f = 100 * R(1900, 4500), S = 26 * f;
      intro = `${N}'s salary is ${$c(S)} a year. ${N} worked out the fortnightly pay like this:`;
      work = `2 fortnights a month, so 12 ${X} 2 = 24 a year<br>${$c(S)} ${DV} 24 = ${$c(S / 24)}`;
      fix = "There are 26 fortnights in a year (52 weeks ÷ 2), not 24: a month is more than 2 fortnights.";
      right = P$("", "Find the correct fortnightly pay.", f, eq(`${$c(S)} ${DV} 26`, $c(f))); }
    else if(k === "tier2All"){ const r = rateEven("mild"), d = 2 + R(1, 3), W = 38 + d;
      intro = `${N} earns ${$c(r)} an hour. After 38 hours, the first 2 hours are paid at time-and-a-half, then double time. For a ${W}-hour week, ${N} wrote:`;
      work = `38 ${X} ${$c(r)} = ${$c(38 * r)}<br>${d} ${X} ${$c(2 * r)} = ${$c(d * 2 * r)}<br>Pay = ${$c(38 * r + d * 2 * r)}`;
      fix = `Only the overtime after the first 2 hours is double time. The first 2 overtime hours are paid at ${$c(1.5 * r)}.`;
      right = P$("", "Find the correct pay.", r * paidOT(W, 38, TIER2(2)), eq(`${$c(38 * r)} + 2 ${X} ${$c(1.5 * r)} + ${d - 2} ${X} ${$c(2 * r)}`, $c(r * paidOT(W, 38, TIER2(2)))), { work:2 }); }
    else { const r = rate("mild"), W = pick([4, 6, 8]), pay = 2 * W * r;
      intro = `Sundays pay double time. ${N} was paid ${$c(pay)} for ${W} hours on a Sunday and worked out the ordinary hourly rate like this:`;
      work = `${$c(pay)} ${DV} ${W} = ${$c(pay / W)} an hour`;
      fix = `Dividing by the ${W} hours worked gives the Sunday rate. Divide by the ${2 * W} paid hours for the ordinary rate.`;
      right = P$("", "Find the correct ordinary hourly rate.", r, eq(`${$c(pay)} ${DV} ${2 * W}`, $c(r)), { unit:"an hour" }); }
    return { full:true, pc:2, said:{ name:N, intro, work }, text:"",
      parts:withLabs([ PT("", "What went wrong?", fix, "", { lines:2 }), right ]) };
  }

  /* =====================================================================
     K  COMMISSION — a percentage of sales; a retainer; over a threshold; in tiers
     ===================================================================== */
  function qCommission(L, i, o, used){
    const p = person(used), N = p.name;
    if(L === "sweet"){
      const c = pick([2, 3, 4, 5, 6, 8, 10]), s = [R(4, 12), R(13, 22), R(23, 40)].map(v => v * 1000 * 100);
      return { full:true, pc:3, text:`${N} sells cars and earns <b>${c}%</b> commission on sales. Find the commission on sales of:`,
        parts:withLabs(s.map(v => P$("", `${$c(v)}`, v * c / 100, eq(`${c}% ${X} ${$c(v)}`, $c(v * c / 100))))) };
    }
    if(L === "mild"){
      const ret = 100 * 50 * R(6, 14), c = pick([2, 2.5, 3, 4, 5]), S = 100 * 100 * R(80, 300), com = S * c / 100;
      return { full:true, pc:2, text:`${N} works in sales and is paid a <b>retainer</b> of <b>${$c(ret)}</b> a week, plus <b>${pct(c)}</b> commission on everything ${N} sells. This week ${N} sold <b>${$c(S)}</b>.`,
        parts:withLabs([ P$("", "Find the commission.", com, eqm(`${pct(c)} ${X} ${$c(S)}`, com)),
                         P$("", `Find ${N}'s total pay for the week.`, ret + com, eqm(`${$c(ret)} + ${$c(com)}`, ret + com)) ]) };
    }
    if(L === "medium"){
      if(i % 2 === 0){
        const ret = 100 * 50 * R(6, 12), c = pick([3, 4, 5, 6]), T = 100 * 1000 * pick([5, 8, 10, 12]), S = T + 100 * 50 * R(40, 400), over = S - T, com = over * c / 100;
        return { full:true, pc:3, text:`${N} earns <b>${$c(ret)}</b> a week, plus <b>${c}%</b> commission on sales <b>over ${$c(T)}</b>. This week ${N} sold <b>${$c(S)}</b>.`,
          parts:withLabs([ P$("", `How much of the sales is over ${$c(T)}?`, over, eq(`${$c(S)} − ${$c(T)}`, $c(over))),
                           P$("", "Find the commission.", com, eqm(`${c}% ${X} ${$c(over)}`, com)),
                           P$("", "Find the total pay for the week.", ret + com, eqm(`${$c(ret)} + ${$c(com)}`, ret + com)) ]) };
      }
      const price = 100 * 1000 * R(520, 1450), c = pick([1.8, 2, 2.2, 2.5, 2.75]), keep = pick([30, 40, 45, 50]), com = price * c / 100;
      return { full:true, pc:2, text:`${N} is a real estate agent. The agency charges <b>${pct(c)}</b> commission on the sale price of a house, and ${N} keeps <b>${keep}%</b> of the commission. ${N} sells a house for <b>${$c(price)}</b>.`,
        parts:withLabs([ P$("", "Find the agency's commission.", com, eqm(`${pct(c)} ${X} ${$c(price)}`, com)),
                         P$("", `How much does ${N} keep?`, com * keep / 100, eqm(`${keep}% ${X} ${$c(com)}`, com * keep / 100)) ]) };
    }
    if(i % 2 === 0){
      const t = [{ upto:5000, c:5 }, { upto:20000, c:3 }, { upto:Infinity, c:1.5 }];
      const S = 100 * 100 * R(220, 650), a = 5000 * 100, b = 15000 * 100, rest = S - 20000 * 100;
      const ca = a * .05, cb = b * .03, cc = rest * .015;
      return { full:true, pc:2, text:`${N} is paid commission only, using the table. Last month ${N} sold <b>${$c(S)}</b>.`,
        fig:(op, key) => tableHTML([["Sales", "Commission"], ["the first $5,000", "5%"], ["the next $15,000 (up to $20,000)", "3%"], ["any sales over $20,000", "1.5%"]], op, key, "rates"),
        parts:withLabs([ P$("", "Find the commission on the first $5,000.", ca, eq(`5% ${X} $5,000`, $c(ca))),
                         P$("", "Find the commission on the next $15,000.", cb, eq(`3% ${X} $15,000`, $c(cb))),
                         P$("", "Find the commission on the sales over $20,000.", cc, eqm(`1.5% ${X} (${$c(S)} − $20,000)`, cc)),
                         P$("", `Find ${N}'s total commission for the month.`, ca + cb + cc, eqm(`${$c(ca)} + ${$c(cb)} + ${$c(cc)}`, ca + cb + cc)) ]) };
    }
    const ret = 100 * 50 * R(6, 12), c = pick([2, 4, 5]), S = 100 * 500 * R(20, 120), E = ret + S * c / 100;
    return { full:true, pc:2, text:`${N} earns a retainer of <b>${$c(ret)}</b> a week plus <b>${c}%</b> commission on sales. Last week ${N} earned <b>${$c(E)}</b>.`,
      parts:withLabs([ P$("", "How much of that was commission?", E - ret, eq(`${$c(E)} − ${$c(ret)}`, $c(E - ret))),
                       P$("", `What were ${N}'s sales for the week?`, S, `${c}% of the sales is ${$c(E - ret)}: ${eq(`${$c(E - ret)} ${DV} ${c} ${X} 100`, $c(S))}.`, { work:2 }) ]) };
  }

  /* =====================================================================
     L  PIECEWORK — paid by the item
     ===================================================================== */
  function qPiece(L, i, o, used){
    const p = person(used), N = p.name;
    if(L === "sweet"){
      const c = pick([60, 75, 80, 120, 125, 150, 250]), items = pick(["bucket of fruit", "box packed", "letterbox flyer bundle", "seedling potted"]);
      const n1 = R(20, 60), n2 = R(61, 120), goal = c * 10 * R(4, 12);
      return { full:true, pc:3, text:`${N} is paid <b>${$c(c)}</b> for each ${items}.`,
        parts:withLabs([ P$("", `How much does ${N} earn for ${n1}?`, n1 * c, eq(`${n1} ${X} ${$c(c)}`, $c(n1 * c))),
                         P$("", `How much does ${N} earn for ${n2}?`, n2 * c, eq(`${n2} ${X} ${$c(c)}`, $c(n2 * c))),
                         PN("", `How many does ${N} need to earn <b>${$c(goal)}</b>?`, goal / c, "", eq(`${$c(goal)} ${DV} ${$c(c)}`, String(goal / c))) ]) };
    }
    if(L === "mild"){
      const c = pick([35, 40, 45, 55, 65, 85]), days = ["Mon", "Tue", "Wed", "Thu", "Fri"], n = days.map(() => R(80, 260)), tot = n.reduce((a, b) => a + b, 0);
      return { full:true, pc:2, text:`${N} packs boxes and is paid <b>${c}c</b> for each box. The table shows a week's work.`,
        fig:(op, key) => tableHTML([["Day"].concat(days, ["Total"]), ["Boxes packed"].concat(n.map(String), [B(String(tot))])], op, key, "sheet"),
        parts:withLabs([ PN("", "How many boxes did " + N + " pack this week?", tot, "boxes", eq(n.join(" + "), String(tot))),
                         P$("", `How much did ${N} earn?`, tot * c, eq(`${tot} ${X} ${$c(c)}`, $c(tot * c))) ]) };
    }
    if(L === "medium"){
      const c1 = 50 * R(1, 6) + 40, c2 = c1 + 10 * R(3, 12), b = R(150, 220), n = b + R(20, 140);
      return { full:true, pc:3, text:`A clothing factory pays <b>${$c(c1)}</b> for each shirt finished, up to ${b} shirts a week, and <b>${$c(c2)}</b> for every shirt after that. ${N} finishes <b>${n} shirts</b> this week.`,
        parts:withLabs([ P$("", `Find the pay for the first ${b} shirts.`, b * c1, eq(`${b} ${X} ${$c(c1)}`, $c(b * c1))),
                         P$("", "Find the pay for the rest.", (n - b) * c2, eq(`${n - b} ${X} ${$c(c2)}`, $c((n - b) * c2))),
                         P$("", "Find the total pay for the week.", b * c1 + (n - b) * c2, eq(`${$c(b * c1)} + ${$c((n - b) * c2)}`, $c(b * c1 + (n - b) * c2))) ]) };
    }
    if(i % 2) return qPiece("medium", i, o, used);
    const c = pick([30, 35, 40, 45]), perH = R(55, 90), H = 38, pay = c * perH * H, hr = c * perH, target = 100 * R(28, 40), need = Math.ceil(target / c);
    return { full:true, pc:3, text:`${N} is paid <b>${c}c</b> for each item assembled and works <b>${H} hours</b> a week, assembling about <b>${perH} items an hour</b>.`,
      parts:withLabs([ P$("", `Find ${N}'s weekly pay.`, pay, `${eq(`${perH} ${X} ${H}`, String(perH * H))} items; ${eq(`${perH * H} ${X} ${$c(c)}`, $c(pay))}.`, { work:2 }),
                       P$("", "What is that as an hourly rate?", hr, eq(`${perH} ${X} ${$c(c)}`, $c(hr)), { unit:"an hour" }),
                       PN("", `How many items an hour would earn at least <b>${$c(target)}</b> an hour?`, need, "items", `${target % c ? eqn(`${$c(target)} ${DV} ${$c(c)} ≈ ${Math.round(target / c * 100) / 100}`) : eq(`${$c(target)} ${DV} ${$c(c)}`, String(target / c))}, so ${need} items an hour.`) ]) };
  }

  /* =====================================================================
     M  LEAVE LOADING — 4 weeks' annual leave, plus 17.5% of that pay
     ===================================================================== */
  function qLeave(L, i, o, used){
    const p = person(used), N = p.name;
    if(L === "sweet" || L === "mild"){
      const r = L === "mild" ? rate("mild") : 0, W = L === "mild" ? 38 * r : 4000 * R(20, 40), F = 4 * W, ld = F * .175;
      const parts = [];
      if(L === "mild") parts.push(P$("", "Find the normal weekly pay.", W, eq(`38 ${X} ${$c(r)}`, $c(W))));
      parts.push(P$("", "Find the pay for 4 weeks.", F, eq(`4 ${X} ${$c(W)}`, $c(F))), P$("", "Find the leave loading.", ld, eqm(`17.5% ${X} ${$c(F)}`, ld)), P$("", "Find the total holiday pay.", F + ld, eqm(`${$c(F)} + ${$c(ld)}`, F + ld)));
      return { full:true, pc:L === "mild" ? 2 : 3, text:`${N} ${L === "mild" ? `earns <b>${$c(r)}</b> an hour for a 38-hour week` : `is paid <b>${$c(W)}</b> a week`} and takes <b>4 weeks</b> of annual leave, with a leave loading of <b>17.5%</b> of the 4 weeks' pay.`, parts:withLabs(parts) };
    }
    if(L === "medium"){
      const W = 4000 * R(20, 45), S = 52 * W, F = 4 * W, ld = F * .175;
      return { full:true, pc:2, text:`${N} is ${an(person(used, true).job)} on a salary of <b>${$c(S)}</b> a year and takes <b>4 weeks</b> of annual leave with a <b>17.5%</b> leave loading.`,
        parts:withLabs([ P$("", "Find the weekly pay.", W, eq(`${$c(S)} ${DV} 52`, $c(W))), P$("", "Find the pay for 4 weeks.", F, eq(`4 ${X} ${$c(W)}`, $c(F))),
                         P$("", "Find the leave loading.", ld, eqm(`17.5% ${X} ${$c(F)}`, ld)), P$("", "Find the total holiday pay.", F + ld, eqm(`${$c(F)} + ${$c(ld)}`, F + ld)) ]) };
    }
    if(i % 2) return qLeave("medium", i, o, used);
    const W = 4000 * R(20, 45), F = 4 * W, ld = F * .175;
    return { full:true, pc:3, text:`${N} received a leave loading of <b>${$c(ld)}</b>, which is 17.5% of 4 weeks' normal pay.`,
      parts:withLabs([ P$("", "Find 4 weeks' normal pay.", F, eq(`${$c(ld)} ${DV} 17.5 ${X} 100`, $c(F)), { work:2 }),
                       P$("", `Find ${N}'s weekly pay.`, W, eq(`${$c(F)} ${DV} 4`, $c(W))),
                       P$("", `Find ${N}'s annual salary.`, 52 * W, eq(`52 ${X} ${$c(W)}`, $c(52 * W))) ]) };
  }

  /* =====================================================================
     N  FLUENCY — bare calculations, no working space
     ===================================================================== */
  const FKINDS = ["mul", "sal", "pen", "rate", "year", "fort", "month", "ot", "comm"];
  function qFluency(L, i, o, used){
    if(!used.fk || !used.fk.length) used.fk = shuffle(FKINDS);
    const k = used.fk.pop(), r = L === "sweet" ? 100 * R(18, 32) : rate(L === "spicy" ? "medium" : L);
    const W = (L === "sweet" || L === "mild") && k !== "month" ? 10000 * R(8, 20) : 6000 * R(15, 40), S = 52 * W;
    const F = (expr, v, kind, why) => ({ expr, val:v, vk:kind, ans:kind === "$" ? $c(v) : fh(v), why });
    if(k === "mul"){ const H = R(3, 40); return F(`${H} h ${X} ${$c(r)}`, H * r, "$", eqm(`${H} ${X} ${$c(r)}`, H * r)); }
    if(k === "sal") return F(`${$c(S)} a year → a week`, W, "$", eq(`${$c(S)} ${DV} 52`, $c(W)));
    if(k === "pen"){ const h = R(2, 8), m = pick([1.5, 2, 2.5]); return F(`${h} h at ${MW[m]} → paid hours`, h * m, "n", eq(`${h} ${X} ${fh(m)}`, fh(h * m))); }
    if(k === "rate"){ const m = pick([1.5, 2, 2.5]); return F(`${MW[m]} on ${$c(r)}`, r * m, "$", eqm(`${fh(m)} ${X} ${$c(r)}`, r * m)); }
    if(k === "year") return F(`${$c(W)} a week → a year`, S, "$", eq(`52 ${X} ${$c(W)}`, $c(S)));
    if(k === "fort") return F(`${$c(S)} a year → a fortnight`, 2 * W, "$", eq(`${$c(S)} ${DV} 26`, $c(2 * W)));
    if(k === "month") return F(`${$c(S)} a year → a month`, S / 12, "$", eqm(`${$c(S)} ${DV} 12`, S / 12));
    if(k === "ot"){ const d = R(1, 6); return F(`${38 + d} h worked, ×1½ after 38 h → paid hours`, 38 + 1.5 * d, "n", eq(`38 + ${d} ${X} 1½`, fh(38 + 1.5 * d))); }
    const c = pick([2, 3, 4, 5]), s = 100 * 1000 * R(5, 40); return F(`${c}% commission on ${$c(s)}`, s * c / 100, "$", eq(`${c}% ${X} ${$c(s)}`, $c(s * c / 100)));
  }
