  /* =====================================================================
     INCOME TAX AND TAKE-HOME PAY — WORKSHEET CREATOR: the question bank (2026-12-07).
     MA5-FIN-C-01, built beside the teaching tool
     (interactive-tools/stage-5/number/income-tax/) and its Student Quiz.
     Money is in dollars, rounded to the cent with r2() wherever it is kept.

     The tool's idea runs through the paper: tax is a chain of straight lines.
     Each row of the ATO's table is a point and a gradient ("$4,020 plus 30c
     for each $1 over $45,000"), so the tax on an income is the start of its
     row plus the rate × the part over. The gradient is the marginal rate; a
     line from 0 to the point is the average rate. A deduction slides the point
     left and saves deduction × gradient. Pay day is the same line ÷ 52 (or 26,
     or 12) with the 2% Medicare levy, which the ATO's weekly tax table rounds
     to the dollar.

     The tax rates, the PAYG (Schedule 1, Scale 2) coefficients, the jobs, the
     receipts and their reasons are COPIED from the teaching tool, so a paper,
     the quiz and the board agree. Each year: update YRS here and in the tool.

     Every key reason is written as checkable equations (eq()/eqm()); the
     automated check re-evaluates every one of them.
     ===================================================================== */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const roundTo = (v, s) => Math.round(v / s) * s;
  const ceilTo = (v, s) => Math.ceil(v / s - 1e-9) * s;
  const MINUS = "−", X = "×", DV = "÷";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const r2 = v => Math.round(v * 100 + (v >= 0 ? 1e-6 : -1e-6)) / 100;
  function money(v, dp){
    const neg = v < -.004, a = Math.abs(r2(v));
    let d = Math.floor(a + 1e-9), c = Math.round((a - d) * 100); if(c === 100){ d++; c = 0; }
    return (neg ? MINUS : "") + "$" + d.toLocaleString("en-AU") + (c || dp === 2 ? "." + String(c).padStart(2, "0") : "");
  }
  const M = v => money(v), M2 = v => money(v, 2);
  const fc = v => Math.abs(v * 100 - Math.round(v * 100)) > 1e-6;     /* has a part of a cent */
  const hasC = v => Math.abs(r2(v) - Math.round(r2(v))) > .004;
  const Mx = v => hasC(v) ? M2(v) : M(v);
  const ansM = v => Mx(r2(v)) + (fc(v) ? ' <small class="nc">to the nearest cent</small>' : "");
  const cts = r => Math.round(r * 100) + "c";
  const dec = r => r.toFixed(2);
  const nf = n => (Math.round(n * 1000) / 1000).toLocaleString("en-AU");
  const pc1 = v => String(+v.toFixed(1)) + "%";
  const eqn = s => `<span class="eqn">${s}</span>`;
  const eq = (...p) => eqn(p.join(" = "));
  const eqm = (lhs, v) => eqn(`${lhs} ${fc(v) ? "≈" : "="} ${Mx(r2(v))}`);      /* money: ≈ when it rounds to the cent */
  const eqp = (lhs, v) => eqn(`${lhs} ≈ ${pc1(v)}`);

  /* ---------------------------------------------------------- the tax rates and the weekly tax table (copied from the tool) */
  const YRS = {
    "2025-26":{ lab:"2025–26", r:[.16, .30, .37, .45], std:false,
      payg:[[361, 0, 0], [500, .16, 57.8462], [625, .26, 107.8462], [721, .18, 57.8462], [865, .189, 64.3365], [1282, .3227, 180.0385], [2596, .32, 176.5769], [3653, .39, 358.3077], [Infinity, .47, 650.6154]] },
    "2026-27":{ lab:"2026–27", r:[.15, .30, .37, .45], std:true,
      payg:[[362, 0, 0], [538, .15, 54.3462], [673, .25, 108.2135], [721, .17, 54.3473], [865, .179, 60.8377], [1282, .3227, 185.1935], [2596, .32, 181.7319], [3653, .39, 363.4627], [Infinity, .47, 655.7704]] },
    "2027-28":{ lab:"2027–28", r:[.14, .30, .37, .45], std:true, payg:null }
  };
  const TH = [0, 18200, 45000, 135000, 190000], MEDI = .02, SUPER = .12;
  const RCOL = ["#64748b", "#0f766e", "#1d4ed8", "#7c3aed", "#be185d"];
  let YR = "2026-27";
  /* the tax year a paper made today is about */
  const CURRENT_YEAR = (() => { const d = new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1, k = `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
    return YRS[k] ? k : Object.keys(YRS).filter(x => x <= k).pop() || "2026-27"; })();
  const ROWS = {};
  function rows(y){
    y = y || YR;
    if(ROWS[y]) return ROWS[y];
    const out = []; let base = 0;
    for(let i = 0; i < 5; i++){
      const lo = TH[i], hi = i < 4 ? TH[i + 1] : Infinity, r = i ? YRS[y].r[i - 1] : 0;
      out.push({ i, lo, hi, r, base });
      if(hi < Infinity) base = r2(base + r * (hi - lo));
    }
    return (ROWS[y] = out);
  }
  function rowOf(x, y){ const Rw = rows(y); for(let i = 4; i > 0; i--) if(x > Rw[i].lo + 1e-9) return Rw[i]; return Rw[0]; }
  const taxF = (x, y) => { const Rw = rowOf(x, y); return Rw.base + Rw.r * (x - Rw.lo); };
  const tax = (x, y) => r2(taxF(x, y));
  const medi = x => r2(MEDI * x);
  function rowRange(Rw){ return Rw.i === 0 ? "0 – $18,200" : Rw.hi === Infinity ? `${M(Rw.lo + 1)} and over` : `${M(Rw.lo + 1)} – ${M(Rw.hi)}`; }
  function rowRule(Rw){ return Rw.i === 0 ? "Nil" : (Rw.base ? `${M(Rw.base)} plus ` : "") + `${cts(Rw.r)} for each $1 over ${M(Rw.lo)}`; }
  const rowCalc = (Rw, over) => Rw.i === 0 ? "$0" : Rw.base ? `${M(Rw.base)} + ${dec(Rw.r)} ${X} ${M(over)}` : `${dec(Rw.r)} ${X} ${M(over)}`;
  function pieces(a, b, y){
    const out = []; let x = a;
    while(x < b - 1e-9){ const Rw = rowOf(x + 1e-6, y), e = Math.min(b, Rw.hi); out.push({ a:x, b:e, r:Rw.r, i:Rw.i, d:e - x, t:r2(Rw.r * (e - x)) }); x = e; }
    return out;
  }
  /* PAYG withholding, Schedule 1 Scale 2: y = a·x − b with x = weekly earnings in whole dollars + 99c, to the nearest dollar */
  function wk(E, y){
    const P = YRS[y || YR].payg; if(!P) return null;
    const x = Math.floor(E + 1e-9) + .99;
    for(const [up, a, b] of P) if(x < up){ if(!a) return 0; return Math.max(0, Math.floor(Math.round((a * x - b) * 1e6) / 1e6 + .5)); }
    return null;
  }
  const fixMonth = m => { m = r2(m); return Math.round(m * 100) % 100 === 33 ? r2(m + .01) : m; };
  function weekOf(pay, per){ return per === 52 ? Math.floor(pay + 1e-9) : per === 26 ? Math.floor(pay / 2 + 1e-9) : Math.floor(fixMonth(pay) * 3 / 13 + 1e-9); }
  function withFor(pay, per, y){ const w = wk(weekOf(pay, per), y); if(w == null) return null; return per === 52 ? w : per === 26 ? 2 * w : Math.floor(w * 13 / 3 + .5); }
  const hasTable = y => !!YRS[y || YR].payg;

  /* ---------------------------------------------------------- people, jobs and receipts (copied from the tool) */
  const NAMES = ["Priya", "Marco", "Amira", "Jordan", "Mia", "Tane", "Leo", "Aisha", "Noah", "Grace", "Hassan", "Ella", "Kai", "Zara", "Oliver", "Sana", "Billy", "Chloe", "Ben", "Lily",
    "Nadia", "Jo", "Ruben", "Mei", "Liam", "Ava", "Omar", "Isla", "Jack", "Ruby"];
  function person(used){ if(!used.names || !used.names.length) used.names = shuffle(NAMES); return used.names.pop(); }
  const JOBS = [
    { k:"retail", t:"a retail assistant", lo:24000, hi:44500, ex:["course", "suitW"] },
    { k:"apprentice", t:"an apprentice electrician", lo:30000, hi:46000, ex:["tools", "boots", "hivis", "course"] },
    { k:"farmhand", t:"a farmhand", lo:47000, hi:62000, ex:["boots", "tools", "hivis"] },
    { k:"childcare", t:"an early childhood educator", lo:52000, hi:66000, ex:["course", "books", "class"] },
    { k:"chef", t:"a chef", lo:56000, hi:74000, ex:["knives", "chefu", "course"] },
    { k:"designer", t:"a graphic designer", lo:60000, hi:88000, ex:["software", "laptop", "wfh"] },
    { k:"truckie", t:"a truck driver", lo:64000, hi:90000, ex:["hivis", "tolls", "boots"] },
    { k:"nurse", t:"a nurse", lo:68000, hi:98000, ex:["scrubs", "course", "books"] },
    { k:"plumber", t:"a plumber", lo:70000, hi:112000, ex:["tools", "boots", "hivis", "course"] },
    { k:"electrician", t:"an electrician", lo:72000, hi:110000, ex:["tools", "boots", "hivis", "course"] },
    { k:"police", t:"a police officer", lo:78000, hi:106000, ex:["boots", "course", "books"] },
    { k:"physio", t:"a physiotherapist", lo:78000, hi:104000, ex:["course", "books", "wfh"] },
    { k:"teacher", t:"a teacher", lo:80000, hi:124000, ex:["class", "course", "wfh"] },
    { k:"pharmacist", t:"a pharmacist", lo:90000, hi:120000, ex:["course", "books", "wfh"] },
    { k:"developer", t:"a software developer", lo:95000, hi:160000, ex:["laptop", "course", "wfh"] },
    { k:"engineer", t:"a mining engineer", lo:140000, hi:230000, ex:["hivis", "boots", "course"] },
    { k:"pilot", t:"an airline pilot", lo:150000, hi:260000, ex:["course", "books"] },
    { k:"surgeon", t:"a surgeon", lo:240000, hi:420000, ex:["course", "books"] }
  ];
  const jobFor = x => { const c = JOBS.filter(j => x >= j.lo && x <= j.hi); return c.length ? pick(c) : null; };
  const EXP = {
    tools:{ n:"Tools and equipment", k:"work", lo:250, hi:900, why:"Used to earn the income" },
    boots:{ n:"Safety boots", k:"work", lo:140, hi:260, why:"Protective clothing for work" },
    hivis:{ n:"Hi-vis work shirts", k:"work", lo:80, hi:180, why:"Protective clothing for work" },
    scrubs:{ n:"Scrubs with the hospital's logo", k:"work", lo:120, hi:240, why:"A uniform with the employer's logo" },
    course:{ n:"A course for work", k:"work", lo:250, hi:700, why:"Study linked to the job" },
    books:{ n:"Textbooks for work", k:"work", lo:60, hi:180, why:"Used to earn the income" },
    wfh:{ n:"Working from home costs", k:"work", lo:150, hi:450, why:"Power and internet while working from home" },
    laptop:{ n:"Laptop (the work share)", k:"work", lo:400, hi:950, why:"The part used for work" },
    knives:{ n:"Chef's knives", k:"work", lo:160, hi:380, why:"Tools used to earn the income" },
    chefu:{ n:"Chef's uniform", k:"work", lo:100, hi:200, why:"A uniform for work" },
    class:{ n:"Classroom resources", k:"work", lo:150, hi:450, why:"Bought for work and not paid back" },
    tolls:{ n:"Tolls between work sites", k:"work", lo:90, hi:350, why:"Travel between work sites" },
    software:{ n:"Design software", k:"work", lo:250, hi:650, why:"Used to earn the income" },
    suitW:{ n:"Name badge and work polo", k:"work", lo:40, hi:90, why:"A uniform with the shop's logo" },
    union:{ n:"Union fees", k:"extra", lo:300, hi:700, why:"Claimed as well as work expenses" },
    assoc:{ n:"Professional association fee", k:"extra", lo:150, hi:450, why:"Claimed as well as work expenses" },
    donate:{ n:"Donation to a registered charity", k:"extra", lo:50, hi:500, why:"A gift to a registered charity" },
    agent:{ n:"Tax agent's fee", k:"extra", lo:120, hi:260, why:"The cost of doing a tax return" },
    drive:{ n:"Driving from home to work", k:"no", lo:800, hi:2400, why:"Trips between home and work are private" },
    lunch:{ n:"Lunches at work", k:"no", lo:900, hi:2000, why:"Food is a private expense" },
    suit:{ n:"A suit to wear to work", k:"no", lo:250, hi:600, why:"Everyday clothes are private, even worn to work" },
    care:{ n:"Childcare", k:"no", lo:2000, hi:6000, why:"Childcare is a private expense" },
    fine:{ n:"Parking fine", k:"no", lo:90, hi:180, why:"Fines can't be claimed" },
    raffle:{ n:"Charity raffle tickets", k:"no", lo:20, hi:60, why:"Not a gift: there was a chance to win" },
    gym:{ n:"Gym membership", k:"no", lo:500, hi:900, why:"Keeping fit is private" }
  };
  const SHOP = { tools:"Sparky Tool Supply", boots:"Steelcap Workwear", hivis:"Steelcap Workwear", scrubs:"MedWear Uniforms", course:"Skills Plus Training",
    books:"Page & Pen Books", wfh:"Home office records", laptop:"TechHub Computers", knives:"Chef's Edge", chefu:"Kitchen Whites Uniforms", class:"Teach Smart Supplies",
    tolls:"Motorway toll account", software:"DesignSuite Software", suitW:"The Uniform Shop", union:"Union membership", assoc:"Professional association",
    donate:"Helping Hands Foundation", agent:"Easy Tax Accountants", drive:"Fuel receipts", lunch:"Corner Café", suit:"City Suits", care:"Sunbeam Childcare",
    fine:"City Council", raffle:"School fete raffle", gym:"FitZone Gym" };
  const UNION = ["apprentice", "farmhand", "childcare", "chef", "truckie", "nurse", "plumber", "electrician", "police", "teacher", "retail"];
  const ASSOC = ["nurse", "physio", "pharmacist", "engineer", "developer", "teacher", "designer", "pilot", "surgeon"];
  /* from 2026–27, work expenses of $1,000 or less are replaced by the $1,000 standard deduction */
  function claimOf(chips, y){
    const W = chips.filter(c => EXP[c.e].k === "work").reduce((s, c) => s + c.v, 0);
    const Ex = chips.filter(c => EXP[c.e].k === "extra").reduce((s, c) => s + c.v, 0);
    const std = YRS[y || YR].std && W < 1000;
    return { W, Ex, std, D:(std ? 1000 : W) + Ex };
  }
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dlong = d => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;
  const dshort = d => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getFullYear()).slice(2)}`;

  /* ---------------------------------------------------------- numbers by level */
  const ROWX = { 0:[8000, 17800], 1:[20000, 44500], 2:[46000, 134000], 3:[136000, 189000], 4:[192000, 360000] };
  const incomeRow = (i, st) => { const [a, b] = ROWX[i]; return R(Math.ceil(a / st), Math.floor(b / st)) * st; };
  function fresh(used, f){ let v; for(let t = 0; t < 60; t++){ v = f(); if(!used.has("x:" + v)) break; } used.add("x:" + v); return v; }
  const jobBit = X0 => { const j = jobFor(X0); return j ? `, ${j.t},` : ""; };

  /* ---------------------------------------------------------- figures */
  /* the ATO's resident tax rates (page 1, beside the worked example) */
  function ratesHTML(opts){
    return `<div class="rateBox"><div class="rbHead">Resident tax rates ${YRS[YR].lab}</div><table class="rtab"><thead><tr><th>Taxable income</th><th>Tax on this income</th></tr></thead><tbody>`
      + rows(YR).map(r => `<tr><td>${rowRange(r)}</td><td>${rowRule(r)}</td></tr>`).join("")
      + `</tbody></table><div class="rbNote">The above rates do not include the Medicare levy of 2%.</div></div>`;
  }
  /* an extract of the weekly tax table: n rows from E0 − a */
  function atoHTML(E0, n, a, key, hi){
    const out = [];
    for(let e = E0 - a; e < E0 - a + n; e++){
      const on = key && (hi ? hi.includes(e) : e === E0);
      out.push(`<tr${on ? ' class="on"' : ""}><td>${nf(e)}</td><td>${nf(wk(e))}</td></tr>`);
    }
    return `<div class="atoBox"><div class="rbHead">Weekly tax table ${YRS[YR].lab}<small>Extract · claiming the tax-free threshold · includes the Medicare levy</small></div>`
      + `<table class="atab"><thead><tr><th>Weekly earnings ($)</th><th>Amount to withhold ($)</th></tr></thead><tbody>${out.join("")}</tbody></table>`
      + `<div class="rbNote">Ignore any cents in the weekly earnings.</div></div>`;
  }
  /* receipts: shop, item and total; tick boxes to sort them; the key ticks and gives the reason */
  function receiptsHTML(chips, key, ticks){
    const y0 = +YR.slice(0, 4);
    const nc = chips.length <= 4 ? chips.length : chips.length <= 6 ? 3 : 4;
    return `<div class="rcGrid" style="--rcn:${nc}">` + chips.map((c, i) => {
      const E0 = EXP[c.e], yes = E0.k !== "no", d = new Date(y0, 6, 1 + (c.day || 0));
      const tk = !ticks ? "" : key ? `<div class="rcTick ${yes ? "y" : "n"}">${yes ? "✓ Claim" : "✗ Can't claim"}<span class="why">${esc(E0.why)}</span></div>`
        : `<div class="rcTick"><span class="bx"></span>Claim <span class="bx"></span>Can't claim</div>`;
      return `<div class="rc"><div class="rcShop">${SHOP[c.e] || E0.n}</div><div class="rcDate">${dshort(d)}</div><div class="rcIt">${E0.n}</div>`
        + `<div class="rcTot"><span>TOTAL</span><b>${M2(c.v)}</b></div>${tk}</div>`;
    }).join("") + `</div>`;
  }
  /* the pay date: the day the paper is made, in its tax year; a week or fortnight ends on the Sunday before */
  function payDates(per){
    const now = new Date(), y0 = +YR.slice(0, 4), f = new Date(y0, 6, 1), l = new Date(y0 + 1, 5, 30);
    let pay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if(pay < f || pay > l){ const m = pay.getMonth(), y = m >= 6 ? y0 : y0 + 1; pay = new Date(y, m, Math.min(pay.getDate(), new Date(y, m + 1, 0).getDate())); }
    const mb = (k, day) => { const y = pay.getFullYear(), m = pay.getMonth() - k; return new Date(y, m, Math.min(day, new Date(y, m + 1, 0).getDate())); };
    if(per === 12){ const s = mb(1, pay.getDate()), e = new Date(pay); e.setDate(e.getDate() - 1); let count = 0; while(mb(count, pay.getDate()) >= f) count++; return { s, e, pay, count }; }
    const len = per === 52 ? 7 : 14, e = new Date(pay); do e.setDate(e.getDate() - 1); while(e.getDay() !== 0);
    const s = new Date(e); s.setDate(s.getDate() - len + 1);
    let count = 0; const t = new Date(pay); while(t >= f){ count++; t.setDate(t.getDate() - len); }
    return { s, e, pay, count };
  }
  const BL = '<span class="gapBox"></span>';
  /* a payslip with blanks: rows [label, value or null (a blank), key value] */
  function payslipHTML(ps, key){
    const v = (x, k) => x != null ? x : key ? `<b class="keyFill">${k}</b>` : BL;
    return `<div class="slip"><div class="slTop"><b>${esc(ps.emp)}</b><span>PAYSLIP</span></div>`
      + `<div class="slInfo"><div><span>Employee</span><b>${esc(ps.name)}</b></div><div><span>Pay period</span><b>${ps.period}</b></div><div><span>Pay date</span><b>${ps.date}</b></div></div>`
      + `<table class="slTab">${ps.rows.map(r => `<tr class="${r[3] || ""}"><td>${r[0]}</td><td>${v(r[1], r[2])}</td></tr>`).join("")}</table>`
      + (ps.ytd ? `<div class="slYtd">${ps.ytd.map(r => `<div><span>${r[0]}</span><b>${v(r[1], r[2])}</b></div>`).join("")}</div>` : "") + `</div>`;
  }
  const EMPLOYER = { retail:"Harbourside Homewares", apprentice:"Brightline Electrical Pty Ltd", farmhand:"Wattle Creek Farms", childcare:"Little Gumnuts Early Learning",
    chef:"The Copper Pot Bistro", designer:"Pixel & Pine Studio", truckie:"Ridgeline Freight Co.", nurse:"Riverbend Hospital", plumber:"FlowRight Plumbing",
    electrician:"Brightline Electrical Pty Ltd", police:"Coastal Police District", physio:"Active Life Physiotherapy", teacher:"Lakeview High School",
    pharmacist:"Corner Street Pharmacy", developer:"Codewave Software", engineer:"Redstone Mining Pty Ltd", pilot:"Bluegum Air", surgeon:"Riverbend Hospital" };

  /* the graph of tax against taxable income (mm): the line in its row colours, points, a dashed claim, a key-only line */
  function taxGraph(g, opts, key){
    const W = g.wmm, H = g.hmm, padL = 17, padB = 11, padT = 5, padR = 4;
    const cols = Math.round(g.xMax / g.xUnit), rws = Math.round(g.yMax / g.yUnit);
    const sx = (W - padL - padR) / cols, sy = (H - padB - padT) / rws;
    const X0 = padL, Y0 = padT + rws * sy, xm = v => X0 + v / g.xUnit * sx, ym = v => Y0 - v / g.yUnit * sy;
    const n2 = v => v.toFixed(2), bw = opts.bw;
    let s = "";
    const T = (x, y, str, fill, size, weight, anchor) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size || 2.6)}" fill="${fill}" font-weight="${weight || 700}" text-anchor="${anchor || "middle"}" dominant-baseline="central">${str}</text>`;
    for(let i = 0; i <= cols; i++) s += `<line x1="${n2(X0 + i * sx)}" y1="${n2(padT)}" x2="${n2(X0 + i * sx)}" y2="${n2(Y0)}" stroke="${i % (g.xEvery || 1) ? "#e2e8f0" : "#b6c0cc"}" stroke-width="${i % (g.xEvery || 1) ? .2 : .3}"/>`;
    for(let j = 0; j <= rws; j++) s += `<line x1="${n2(X0)}" y1="${n2(Y0 - j * sy)}" x2="${n2(X0 + cols * sx)}" y2="${n2(Y0 - j * sy)}" stroke="${j % (g.yEvery || 1) ? "#e2e8f0" : "#b6c0cc"}" stroke-width="${j % (g.yEvery || 1) ? .2 : .3}"/>`;
    s += `<line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0 + cols * sx + 2)}" y2="${n2(Y0)}" stroke="#111827" stroke-width=".5"/><line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0)}" y2="${n2(padT - 2)}" stroke="#111827" stroke-width=".5"/>`;
    const kf = v => v === 0 ? "0" : v >= 1000 ? (v / 1000).toLocaleString("en-AU") + "k" : String(v);
    for(let i = g.xEvery || 1; i <= cols; i += g.xEvery || 1) s += T(X0 + i * sx, Y0 + 2.6, kf(i * g.xUnit), "#111827", 2.4, 700);
    for(let j = g.yEvery || 1; j <= rws; j += g.yEvery || 1) s += T(X0 - 1.2, Y0 - j * sy, kf(j * g.yUnit), "#111827", 2.4, 700, "end");
    s += T(X0 - 1.2, Y0, "0", "#111827", 2.4, 700, "end");
    s += T(X0 + cols * sx / 2, Y0 + 7, "Taxable income ($)", "#374151", 2.7, 900);
    s += T(X0 + 1, padT - 3, "Tax ($)", "#374151", 2.7, 900, "start");
    /* the tax line, one colour per row */
    rows(YR).forEach(r => {
      const a = Math.max(r.lo, 0), b = Math.min(r.hi, g.xMax); if(b <= a) return;
      s += `<line x1="${n2(xm(a))}" y1="${n2(ym(taxF(a)))}" x2="${n2(xm(b))}" y2="${n2(ym(taxF(b)))}" stroke="${bw ? "#111827" : RCOL[r.i]}" stroke-width=".8" stroke-linecap="round"/>`;
    });
    (g.dashed || []).forEach(L => { if(L.keyOnly && !key) return; s += `<line x1="${n2(xm(L.a[0]))}" y1="${n2(ym(L.a[1]))}" x2="${n2(xm(L.b[0]))}" y2="${n2(ym(L.b[1]))}" stroke="${L.keyOnly ? "#15803d" : bw ? "#111827" : (L.col || "#dc2626")}" stroke-width=".6" stroke-dasharray="1.6 1.2"/>`;
      if(L.name){ s += T(xm(L.nameAt[0]), ym(L.nameAt[1]), L.name, L.keyOnly ? "#15803d" : bw ? "#111827" : (L.col || "#dc2626"), 2.4, 900, L.anchor || "middle"); } });
    (g.dots || []).forEach(d => { if(d.keyOnly && !key) return;
      s += `<circle cx="${n2(xm(d.x))}" cy="${n2(ym(d.y))}" r="0.9" fill="${d.keyOnly ? "#15803d" : "#111827"}"/>`;
      if(d.lab) s += T(xm(d.x) + (d.dx || -1.5), ym(d.y) + (d.dy || -2.6), d.lab, d.keyOnly ? "#15803d" : "#111827", 2.4, 800, d.anchor || "end"); });
    (g.guides || []).forEach(gd => { if(gd.keyOnly && !key) return;
      s += `<polyline points="${n2(xm(gd.x))},${n2(Y0)} ${n2(xm(gd.x))},${n2(ym(gd.y))} ${n2(X0)},${n2(ym(gd.y))}" fill="none" stroke="${gd.keyOnly ? "#15803d" : "#475569"}" stroke-width=".35" stroke-dasharray="1 .9"/>`; });
    return `<svg class="graph" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm" font-family="Inter, Arial, sans-serif">${s}</svg>`;
  }

  /* ---------------------------------------------------------- parts */
  const P$ = (lab, ask, v, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"$", ans:ansM(v), why, val:r2(v), vk:"$", work:1 }, o || {});
  const PN = (lab, ask, v, unit, why, o) => Object.assign({ lab, ask, ansLab:"", unit, ans:`${nf(v)}${unit ? " " + unit : ""}`, why, val:v, vk:"n", work:1 }, o || {});
  const PR = (lab, ask, v, why, o) => Object.assign({ lab, ask, ansLab:"", unit:"%", ans:pc1(v), why, val:v, vk:"%", work:1 }, o || {});
  const PT = (lab, ask, ans, why, o) => Object.assign({ lab, ask, ansLab:null, lines:2, ans, why, vk:"t", work:0 }, o || {});
  const labs = "abcdefg";
  function withLabs(parts){ if(parts.length > 1) parts.forEach((p, i) => { p.lab = `(${labs[i]})`; }); else parts[0].lab = ""; return parts; }
  const one = (text, part) => ({ text, parts:withLabs([part]) });
  const taxWhy = (X0, Rw) => Rw.i === 0 ? `${M(X0)} is in the row 0 – $18,200: Nil.` : `${M(X0)} is in the row ${rowRange(Rw)}: ${rowRule(Rw)}. Over ${M(Rw.lo)}: ${eq(`${M(X0)} ${MINUS} ${M(Rw.lo)}`, M(X0 - Rw.lo))}. Tax: ${eqm(rowCalc(Rw, X0 - Rw.lo), tax(X0))}.`;


  /* =====================================================================
     A  TAX FROM THE RATES — the row, the part over, the tax on it, the total
     ===================================================================== */
  function qRates(L, i, o, used){
    const N = person(used);
    const row = L === "sweet" ? pick([1, 2, 2]) : L === "mild" ? pick([1, 2, 3]) : L === "medium" ? pick([2, 3, 4]) : pick([2, 3, 4, 4]);
    const X0 = fresh(used, () => incomeRow(row, L === "sweet" ? 1000 : L === "mild" ? 100 : 1)), Rw = rowOf(X0), over = X0 - Rw.lo, part = r2(Rw.r * over), T = tax(X0);
    const text = `${N}${jobBit(X0)} has a taxable income of <b>${M(X0)}</b>.`;
    if(L === "sweet"){
      const ps = [ PT("", "Which row of the tax rates is the income in?", rowRange(Rw), `${rowRule(Rw)}.`, { lines:1 }),
        P$("", "How much of the income is over the start of that row?", over, eq(`${M(X0)} ${MINUS} ${M(Rw.lo)}`, M(over))),
        P$("", `Find the tax on that part (${cts(Rw.r)} for each $1).`, part, eqm(`${dec(Rw.r)} ${X} ${M(over)}`, part)) ];
      if(Rw.i >= 2) ps.push(P$("", "Find the total tax.", T, eqm(`${M(Rw.base)} + ${Mx(part)}`, T)));
      return { full:true, pc:2, text, parts:withLabs(ps) };
    }
    if(L === "mild") return { full:true, pc:2, text, parts:withLabs([
      P$("", "How much of the income is taxed at the highest rate it reaches?", over, `${rowRange(Rw)}: ${eq(`${M(X0)} ${MINUS} ${M(Rw.lo)}`, M(over))}.`),
      P$("", `How much income tax does ${N} pay?`, T, eqm(rowCalc(Rw, over), T), { work:2 }) ]) };
    return one(`${text} How much income tax does ${N} pay?`, P$("", "", T, taxWhy(X0, Rw), { ansLab:"Tax =", work:2 }));
  }

  /* =====================================================================
     B  THE GRAPH — tax is a chain of straight lines
     ===================================================================== */
  const GW = 96, GH = 74;
  function qGraph(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const X0 = fresh(used, () => pick([50000, 60000, 70000])), T = tax(X0), rd = roundTo(T, 500);
      const g = { xMax:80000, xUnit:5000, xEvery:2, yMax:ceilTo(tax(80000) + 800, 2000), yUnit:1000, yEvery:2, wmm:GW, hmm:GH,
        dots:[{ x:X0, y:T, keyOnly:true }], guides:[{ x:X0, y:T, keyOnly:true }] };
      return { full:true, side:true, text:`The graph shows the income tax on taxable incomes up to $80,000.`,
        fig:(op, key) => taxGraph(g, op, key),
        parts:withLabs([ P$("", `Use the graph to estimate the tax on ${M(X0)}.`, rd, `Up from ${M(X0)} to the line, then across: about ${M(rd)}.`, { ans:`about ${M(rd)}`, work:0 }),
          P$("", `Use the tax rates to find the tax on ${M(X0)} exactly.`, T, taxWhy(X0, rowOf(X0))),
          PT("", `How much more tax is paid for each extra $1 of income at ${M(X0)}?`, `${cts(rowOf(X0).r)}: the gradient of that piece of the line`, `The row ${rowRange(rowOf(X0))} adds ${cts(rowOf(X0).r)} for each $1.`, { lines:1 }) ]) };
    }
    if(L === "mild"){
      const X0 = fresh(used, () => pick([60000, 70000, 80000, 90000])), T = tax(X0), Rw = rowOf(X0), P1 = rows(YR)[2];
      const g = { xMax:100000, xUnit:5000, xEvery:2, yMax:ceilTo(tax(100000) + 800, 2000), yUnit:1000, yEvery:2, wmm:GW, hmm:GH,
        dots:[{ x:18200, y:0, lab:"(18,200, 0)", dy:-2.4, anchor:"end", dx:-1.2 }, { x:45000, y:P1.base, lab:`(45,000, ${nf(P1.base)})` }, { x:X0, y:T, lab:`(${nf(X0)}, ${nf(T)})` }] };
      return { full:true, side:true, text:`The graph shows the income tax on taxable incomes up to $100,000, with three points marked.`,
        fig:(op, key) => taxGraph(g, op, key),
        parts:withLabs([ PN("", "Find the gradient of the piece from $18,200 to $45,000.", rows(YR)[1].r, "", eq(`${nf(P1.base)} ${DV} (45,000 ${MINUS} 18,200)`, dec(rows(YR)[1].r)), { ans:dec(rows(YR)[1].r) }),
          PN("", `Find the gradient of the piece from $45,000 to ${M(X0)}.`, Rw.r, "", eq(`(${nf(T)} ${MINUS} ${nf(P1.base)}) ${DV} (${nf(X0)} ${MINUS} 45,000)`, dec(Rw.r)), { ans:dec(Rw.r) }),
          PT("", "What does each gradient mean?", `The tax on each extra $1: ${cts(rows(YR)[1].r)} in the first piece, ${cts(Rw.r)} after $45,000 (the marginal rates in the table).`, "", { lines:2 }) ]) };
    }
    if(L === "medium"){
      const X0 = fresh(used, () => pick([60000, 80000, 100000, 120000])), T = tax(X0), Rw = rowOf(X0), av = T / X0 * 100;
      const g = { xMax:140000, xUnit:10000, xEvery:2, yMax:ceilTo(tax(140000) + 1500, 5000), yUnit:2500, yEvery:2, wmm:GW, hmm:GH,
        dots:[{ x:X0, y:T }], dashed:[{ a:[0, 0], b:[X0, T], keyOnly:true, name:"average", nameAt:[X0 * .55, T * .55 + 2600], anchor:"end" }] };
      return { full:true, side:true, text:`The graph shows the income tax on taxable incomes up to $140,000. The point marked is ${N}'s taxable income, <b>${M(X0)}</b>.`,
        fig:(op, key) => taxGraph(g, op, key),
        parts:withLabs([ P$("", `Find ${N}'s tax exactly from the tax rates.`, T, eqm(rowCalc(Rw, X0 - Rw.lo), T)),
          PR("", `Rule a line from (0, 0) to the point. Its gradient is the average tax rate. Find it as a percentage.`, av, eqp(`${Mx(T)} ${DV} ${M(X0)} ${X} 100`, av)),
          PT("", "Which is steeper at the point: the tax line or your line? What does that tell you?", `The tax line: the marginal rate (${cts(Rw.r)}) is more than the average rate (${(+av.toFixed(1))}c in the dollar).`, "", { lines:2 }) ]) };
    }
    /* spicy: the bracket myth drawn as a line that jumps */
    const th = 45000, P2 = rows(YR)[2], X0 = fresh(used, () => pick([46000, 47000, 48000, 50000])), T = tax(X0), myth = r2(.3 * X0), jump = r2(.3 * th - P2.base);
    const g = { xMax:60000, xUnit:5000, xEvery:2, yMax:20000, yUnit:1000, yEvery:4, wmm:GW, hmm:GH,
      dashed:[{ a:[th, .3 * th], b:[60000, 18000], name:"Sam's line", nameAt:[50500, 17200], anchor:"end" }], dots:[{ x:th, y:P2.base }] };
    return { full:true, side:true, text:`Sam thinks that once you earn over $45,000, <i>all</i> of your income is taxed at 30c. Sam drew the dashed line for incomes over $45,000. The solid line is the real tax.`,
      fig:(op, key) => taxGraph(g, op, key),
      parts:withLabs([ P$("", `What tax would Sam's line give on ${M(X0)}?`, myth, eq(`0.30 ${X} ${M(X0)}`, M(myth))),
        P$("", `What is the real tax on ${M(X0)}?`, T, eqm(rowCalc(P2, X0 - th), T)),
        P$("", "How big a jump does Sam's line make at $45,000?", jump, `${eq(`0.30 ${X} $45,000`, M(.3 * th))}; ${eq(`${M(.3 * th)} ${MINUS} ${M(P2.base)}`, M(jump))}.`),
        PT("", "Explain why the real tax line never jumps.", "Each rate is only on the dollars in its own row, so every row starts where the one before it finishes: the line just gets steeper.", "", { lines:2 }) ]) };
  }

  /* =====================================================================
     C  AVERAGE AND MARGINAL RATES
     ===================================================================== */
  function qAvg(L, i, o, used){
    const N = person(used);
    if(L === "sweet" || L === "mild"){
      const X0 = fresh(used, () => incomeRow(L === "sweet" ? 2 : pick([2, 3]), L === "sweet" ? 1000 : 100)), Rw = rowOf(X0), T = tax(X0), av = T / X0 * 100;
      const text = `${N}${jobBit(X0)} has a taxable income of <b>${M(X0)}</b>.`;
      if(L === "sweet") return { full:true, pc:3, text, parts:withLabs([
        P$("", "Find the income tax.", T, eqm(rowCalc(Rw, X0 - Rw.lo), T)),
        PT("", `What is the tax on the next $1 ${N} earns? (the marginal rate)`, `${cts(Rw.r)} (${Math.round(Rw.r * 100)}%)`, `The row ${rowRange(Rw)}.`, { lines:1 }),
        PR("", "What is the average tax rate? (the tax as a percentage of the income)", av, eqp(`${Mx(T)} ${DV} ${M(X0)} ${X} 100`, av), { work:0 }) ]) };
      return { full:true, pc:2, text, parts:withLabs([
        PR("", "Find the average tax rate, to 1 decimal place.", av, `${eqm(rowCalc(Rw, X0 - Rw.lo), T)}; ${eqp(`${Mx(T)} ${DV} ${M(X0)} ${X} 100`, av)}.`, { work:2 }),
        PT("", `${N}'s marginal rate is ${cts(Rw.r)} in the dollar. Why is the average rate lower?`, `The first $18,200 is tax-free and the next dollars are taxed at lower rates; only the dollars over ${M(Rw.lo)} pay ${cts(Rw.r)}.`, "", { lines:2 }) ]) };
    }
    if(L === "medium"){
      const XA = fresh(used, () => incomeRow(pick([1, 2]), 1000)), XB = 2 * XA, TA = tax(XA), TB = tax(XB), A2 = person(used);
      return { full:true, pc:2, text:`${N} has a taxable income of <b>${M(XA)}</b>. ${A2} earns twice as much: <b>${M(XB)}</b>.`, parts:withLabs([
        P$("", `Find ${N}'s tax.`, TA, eqm(rowCalc(rowOf(XA), XA - rowOf(XA).lo), TA)),
        P$("", `Find ${A2}'s tax.`, TB, eqm(rowCalc(rowOf(XB), XB - rowOf(XB).lo), TB)),
        PN("", `How many times as much tax does ${A2} pay?`, Math.round(TB / TA * 100) / 100, "", eqn(`${Mx(TB)} ${DV} ${Mx(TA)} ≈ ${(TB / TA).toFixed(2)}`), { ans:`about ${(TB / TA).toFixed(2)} times`, unit:"" }),
        PT("", "Why is it more than twice as much?", `More of ${A2}'s income is in the higher rows, so the average rate is higher: ${pc1(TB / XB * 100)} against ${pc1(TA / XA * 100)}.`, `${eqp(`${Mx(TB)} ${DV} ${M(XB)} ${X} 100`, TB / XB * 100)}; ${eqp(`${Mx(TA)} ${DV} ${M(XA)} ${X} 100`, TA / XA * 100)}.`, { lines:2 }) ]) };
    }
    if(i % 2 === 1){
      /* spicy: the cut to the lowest rate between two tax years — who saves what? */
      const ks = Object.keys(YRS), k = ks.indexOf(YR), other = k > 0 ? ks[k - 1] : ks[k + 1], [ya, yb] = [other, YR].sort();
      const ra = YRS[ya].r[0], rb = YRS[yb].r[0], X0 = fresh(used, () => R(30000, 160000)), Ta = tax(X0, ya), Tb = tax(X0, yb), sv = r2(Ta - Tb), span = 45000 - 18200;
      const why = y => { const Rw = rowOf(X0, y); return (Rw.i >= 2 ? `${eq(`${dec(YRS[y].r[0])} ${X} ${M(span)}`, M(rows(y)[2].base))} on the dollars from $18,201 to $45,000; ` : "") + eqm(rowCalc(Rw, X0 - Rw.lo), tax(X0, y)) + "."; };
      return { full:true, pc:2, text:`In ${YRS[ya].lab} the rate on each $1 from $18,201 to $45,000 was <b>${cts(ra)}</b>; in ${YRS[yb].lab} it is <b>${cts(rb)}</b>. No other rate changed. ${N} has a taxable income of <b>${M(X0)}</b> in both years.`, parts:withLabs([
        P$("", `Find ${N}'s tax in ${YRS[ya].lab}.`, Ta, why(ya), { work:2 }),
        P$("", `Find ${N}'s tax in ${YRS[yb].lab}.`, Tb, why(yb), { work:2 }),
        P$("", `How much less tax does ${N} pay in ${YRS[yb].lab}?`, sv, eqm(`${Mx(Ta)} ${MINUS} ${Mx(Tb)}`, Ta - Tb)),
        PT("", "Who saves the most from this change? Explain.", `Everyone earning $45,000 or more saves the same: ${eq(`${M(span)} ${X} ${dec(r2(ra - rb))}`, M(r2(span * (ra - rb))))}. Below $45,000 the saving is ${Math.round((ra - rb) * 100)}c for each $1 over $18,200, so it is smaller.`, "", { lines:2 }) ]) };
    }
    /* spicy: the income with a given average rate (solved row by row) */
    let a, X0, Rw;
    for(const t of shuffle([10, 15, 20, 25])){
      for(const r of rows(YR)){ if(!r.i) continue; const x = (r.base - r.r * r.lo) / (t / 100 - r.r); if(x > r.lo && x <= r.hi){ a = t; X0 = x; Rw = r; break; } }
      if(a && !used.has("av:" + a)) break;
    }
    used.add("av:" + a);
    const Xr = Math.round(X0), xs = Math.abs(X0 - Xr) > 1e-6 ? "≈" : "=";
    return { full:true, pc:2, text:`At what taxable income is the average tax rate exactly <b>${a}%</b>?`, parts:withLabs([
      PT("", "Which row of the tax rates must the income be in? How do you know?", rowRange(Rw), `Try the ends of the rows: at ${M(Rw.lo)} the average is ${pc1(Rw.base / Rw.lo * 100)}${Rw.hi < Infinity ? `, at ${M(Rw.hi)} it is ${pc1(tax(Rw.hi) / Rw.hi * 100)}` : ""}.`, { lines:2 }),
      P$("", "Find the income. (Hint: tax = the start of the row + the rate × the part over, and tax = " + a + "% of the income.)", Xr,
        `${eqn(`${M(Rw.base)} + ${dec(Rw.r)}(x ${MINUS} ${nf(Rw.lo)}) = ${dec(a / 100)}x`)}, so ${eqn(`x = (${nf(Rw.r * Rw.lo)} ${MINUS} ${nf(Rw.base)}) ${DV} ${dec(Rw.r - a / 100)} ${xs} ${nf(Xr)}`)}${xs === "≈" ? " (to the nearest dollar)" : ""}.`, { work:3, ans:(xs === "≈" ? "about " : "") + M(Xr) }),
      P$("", "Check: find the tax on that income and its average rate.", tax(Xr), `${eqm(rowCalc(Rw, Xr - Rw.lo), tax(Xr))}; ${eqp(`${Mx(tax(Xr))} ${DV} ${M(Xr)} ${X} 100`, tax(Xr) / Xr * 100)}.`) ]) };
  }

  /* =====================================================================
     D  DEDUCTIONS AND TAXABLE INCOME
     ===================================================================== */
  function receipts(o){
    const pool = JOBS.filter(j => j.lo >= 30000 && j.hi <= 240000), f = o.f !== false, amtL = e => { const E0 = EXP[e]; return f ? roundTo(R(E0.lo, E0.hi), 10) : R(E0.lo, E0.hi); };
    for(let t = 0; t < 600; t++){
      const j = pick(pool), work = shuffle(j.ex).slice(0, R(o.std ? 1 : 2, Math.min(3, j.ex.length)));
      const chips = work.map(e => ({ e, v:amtL(e) })), W0 = chips.reduce((s, c) => s + c.v, 0);
      if(o.std ? W0 >= 1000 : W0 < 1100) continue;
      const extras = [];
      if(UNION.includes(j.k) && Math.random() < .6) extras.push("union");
      if(ASSOC.includes(j.k) && Math.random() < .4) extras.push("assoc");
      if(Math.random() < .5) extras.push("donate");
      if(Math.random() < .25) extras.push("agent");
      if(o.std && !extras.length) extras.push(pick(["donate", "agent"]));
      extras.slice(0, 2).forEach(e => chips.push({ e, v:amtL(e) }));
      shuffle(["drive", "lunch", "suit", "care", "fine", "raffle", "gym"]).slice(0, R(1, 2)).forEach(e => chips.push({ e, v:amtL(e) }));
      if(chips.length > (o.max || 6)) continue;
      const st = f ? 100 : 1, G = R(Math.ceil(Math.max(j.lo, 30000) / st), Math.floor(Math.min(j.hi, 180000) / st)) * st, c = claimOf(chips);
      if(G - c.D <= 18200 + 500 || rowOf(G - c.D).i !== rowOf(G).i) continue;
      chips.forEach(ch => { ch.day = R(0, 362); });
      return { j, G, chips:shuffle(chips), c };
    }
  }
  const STD_LINE = () => `From 2026–27, work expenses of $1,000 or less can be replaced by a <b>$1,000 standard deduction</b>; union fees, donations and tax agent fees go on top.`;
  function qDed(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const G = fresh(used, () => incomeRow(2, 1000)), D = R(11, 38) * 100, Xt = G - D;
      return { full:true, pc:2, text:`${N}${jobBit(G)} earned <b>${M(G)}</b> and can claim <b>${M(D)}</b> of deductions.`, parts:withLabs([
        P$("", `What is ${N}'s taxable income?`, Xt, `Taxable income = income ${MINUS} deductions: ${eq(`${M(G)} ${MINUS} ${M(D)}`, M(Xt))}.`),
        P$("", "Find the income tax on the taxable income.", tax(Xt), eqm(rowCalc(rowOf(Xt), Xt - rowOf(Xt).lo), tax(Xt)), { work:2 }) ]) };
    }
    if(L === "mild" || (L === "medium" && !YRS[YR].std)){
      const rc = receipts({ f:L === "mild", max:L === "mild" ? 5 : 6 }), c = rc.c, Xt = rc.G - c.D, yes = rc.chips.filter(ch => EXP[ch.e].k !== "no");
      return { full:true, pc:3, text:`${N} is ${rc.j.t} and earned <b>${M(rc.G)}</b>. These are some of ${N}'s receipts.`,
        fig:(op, key) => receiptsHTML(rc.chips, key, true),
        parts:withLabs([ PT("", "Tick the receipts that can be claimed.", `Ticked on the receipts: ${yes.map(ch => EXP[ch.e].n.toLowerCase()).join("; ")}.`, "Costs of earning the income, union and association fees, gifts to registered charities and a tax agent's fee can be claimed. Private costs can't.", { lines:0 }),
          P$("", "What are the total deductions?", c.D, eq(yes.map(ch => M(ch.v)).join(" + "), M(c.D))),
          P$("", "What is the taxable income?", Xt, eq(`${M(rc.G)} ${MINUS} ${M(c.D)}`, M(Xt))) ]) };
    }
    if(L === "medium"){
      const rc = receipts({ f:true, std:true }), c = rc.c, Xt = rc.G - c.D, work = rc.chips.filter(ch => EXP[ch.e].k === "work"), ex = rc.chips.filter(ch => EXP[ch.e].k === "extra");
      return { full:true, pc:3, text:`${N} is ${rc.j.t} and earned <b>${M(rc.G)}</b>. These are some of ${N}'s receipts. ${STD_LINE()}`,
        fig:(op, key) => receiptsHTML(rc.chips, key, true),
        parts:withLabs([ P$("", "What do the work expenses add to?", c.W, work.length > 1 ? eq(work.map(ch => M(ch.v)).join(" + "), M(c.W)) : `Only ${EXP[work[0].e].n.toLowerCase()}: ${M(c.W)}.`),
          P$("", "What are the total deductions?", c.D, `Under $1,000, so the standard deduction: ${eq(`$1,000${ex.length ? " + " + ex.map(ch => M(ch.v)).join(" + ") : ""}`, M(c.D))}.`),
          P$("", "What is the taxable income?", Xt, eq(`${M(rc.G)} ${MINUS} ${M(c.D)}`, M(Xt))) ]) };
    }
    /* spicy: a salary, bank interest with no tax withheld, and the receipts */
    const rc = receipts({ f:false, std:!!YRS[YR].std && Math.random() < .5 }), c = rc.c, I = R(300, 2400), Xt = rc.G + I - c.D, yes = rc.chips.filter(ch => EXP[ch.e].k !== "no");
    return { full:true, pc:3, text:`${N} is ${rc.j.t} on a salary of <b>${M(rc.G)}</b>, and also earned <b>${M(I)}</b> of bank interest. These are some of ${N}'s receipts.${YRS[YR].std ? " " + STD_LINE() : ""}`,
      fig:(op, key) => receiptsHTML(rc.chips, key, true),
      parts:withLabs([ P$("", "What are the total deductions?", c.D, c.std ? `Work expenses ${M(c.W)}: under $1,000, so ${eq(`$1,000${c.Ex ? " + " + rc.chips.filter(ch => EXP[ch.e].k === "extra").map(ch => M(ch.v)).join(" + ") : ""}`, M(c.D))}.` : eq(yes.map(ch => M(ch.v)).join(" + "), M(c.D))),
        P$("", "What is the taxable income?", Xt, `The interest is income too: ${eq(`${M(rc.G)} + ${M(I)} ${MINUS} ${M(c.D)}`, M(Xt))}.`),
        P$("", "Find the income tax.", tax(Xt), eqm(rowCalc(rowOf(Xt), Xt - rowOf(Xt).lo), tax(Xt)), { work:2 }) ]) };
  }

  /* =====================================================================
     E  WHAT A DEDUCTION SAVES — its size × the rate where it comes off
     ===================================================================== */
  function qSave(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const D = pick([500, 1000, 1500, 2000]), G = fresh(used, () => R(Math.ceil((45000 + D + 1000) / 1000), 134) * 1000), Rw = rowOf(G);
      return { full:true, pc:2, text:`${N}${jobBit(G)} has an income of <b>${M(G)}</b> and claims a <b>${M(D)}</b> deduction. The deduction comes off the top dollars of the income.`, parts:withLabs([
        PT("", "At what rate are those top dollars taxed?", `${cts(Rw.r)} in the dollar`, `${M(G)} and ${M(G - D)} are both in the row ${rowRange(Rw)}.`, { lines:1 }),
        P$("", "How much less tax does the deduction mean?", D * Rw.r, eqm(`${dec(Rw.r)} ${X} ${M(D)}`, D * Rw.r)) ]) };
    }
    if(L === "mild"){
      let G, D;
      for(let t = 0; t < 80; t++){ G = fresh(used, () => incomeRow(pick([2, 3]), 100)); D = R(110, 380) * 10; if(rowOf(G).i === rowOf(G - D).i) break; }
      const T0 = tax(G), T1 = tax(G - D), Rw = rowOf(G);
      return { full:true, pc:3, text:`${N}${jobBit(G)} earned <b>${M(G)}</b> and can claim <b>${M(D)}</b> of deductions.`, parts:withLabs([
        P$("", "Find the tax with no deductions.", T0, eqm(rowCalc(Rw, G - Rw.lo), T0)),
        P$("", "Find the tax on the taxable income.", T1, `${eq(`${M(G)} ${MINUS} ${M(D)}`, M(G - D))}; ${eqm(rowCalc(Rw, G - D - Rw.lo), T1)}.`),
        P$("", "How much tax do the deductions save? Check it another way.", r2(T0 - T1), `${eqm(`${Mx(T0)} ${MINUS} ${Mx(T1)}`, T0 - T1)}; check: ${eqm(`${M(D)} ${X} ${dec(Rw.r)}`, D * Rw.r)}.`) ]) };
    }
    if(L === "medium"){
      const D = pick([500, 1000, 1500, 2000]), XA = fresh(used, () => R(Math.ceil((18200 + D + 3000) / 1000), 44) * 1000), XB = fresh(used, () => Math.random() < .6 ? R(Math.ceil((135000 + D + 3000) / 1000), 186) * 1000 : R(Math.ceil((195000 + D) / 1000), 300) * 1000);
      const A2 = person(used), sA = r2(D * rowOf(XA).r), sB = r2(D * rowOf(XB).r);
      return { full:true, pc:3, text:`${N} has a taxable income of <b>${M(XA)}</b> and ${A2} has <b>${M(XB)}</b>. Each gives <b>${M(D)}</b> to a registered charity and claims it as a deduction.`, parts:withLabs([
        P$("", `How much tax does the donation save ${N}?`, sA, eqm(`${M(D)} ${X} ${dec(rowOf(XA).r)}`, sA)),
        P$("", `How much tax does it save ${A2}?`, sB, eqm(`${M(D)} ${X} ${dec(rowOf(XB).r)}`, sB)),
        PT("", "Why does the same donation save different amounts?", `It comes off each person's top dollars: ${N}'s are taxed ${cts(rowOf(XA).r)} in the dollar, ${A2}'s ${cts(rowOf(XB).r)}. ${A2} saves ${Mx(r2(sB - sA))} more.`, eqm(`${Mx(sB)} ${MINUS} ${Mx(sA)}`, sB - sA), { lines:2 }) ]) };
    }
    /* spicy: a deduction that crosses a threshold */
    const th = pick([45000, 135000]), D = R(20, 40) * 100, G = fresh(used, () => th + roundTo(D * (.25 + Math.random() * .5), 10)), pc = pieces(G - D, G), T0 = tax(G), T1 = tax(G - D), up = G - th;
    return { full:true, pc:3, text:`${N}${jobBit(G)} earned <b>${M(G)}</b> and can claim <b>${M(D)}</b> of deductions.`, parts:withLabs([
      P$("", `How much of the ${M(D)} comes off dollars over ${M(th)}?`, up, eq(`${M(G)} ${MINUS} ${M(th)}`, M(up))),
      P$("", "How much tax do the deductions save?", r2(T0 - T1), eqm(pc.map(p => `${M(p.d)} ${X} ${dec(p.r)}`).join(" + "), pc.reduce((s, p) => s + p.t, 0))),
      P$("", "Check by finding the tax before and after the deductions.", r2(T0 - T1), `${eqm(rowCalc(rowOf(G), G - rowOf(G).lo), T0)}; ${eqm(rowCalc(rowOf(G - D), G - D - rowOf(G - D).lo), T1)}; ${eqm(`${Mx(T0)} ${MINUS} ${Mx(T1)}`, T0 - T1)}.`, { work:2 }) ]) };
  }

  /* =====================================================================
     F  PAY RISES — the extra tax, and what is kept
     ===================================================================== */
  function qRise(L, i, o, used){
    const N = person(used);
    if(L === "sweet" || L === "mild"){
      let X0, D;
      for(let t = 0; t < 80; t++){ X0 = fresh(used, () => incomeRow(L === "sweet" ? 2 : pick([1, 2, 3]), L === "sweet" ? 1000 : 100)); D = pick([1000, 2000, 2500, 3000, 4000, 5000]); if(rowOf(X0).i === rowOf(X0 + D).i) break; }
      const Rw = rowOf(X0), ex = r2(D * Rw.r), kp = r2(D - ex);
      const ps = [ P$("", "How much extra income tax will " + N + " pay?", ex, `The rise stays in the row ${rowRange(Rw)}: ${eqm(`${M(D)} ${X} ${dec(Rw.r)}`, ex)}.`),
        P$("", "How much of the rise does " + N + " keep?", kp, eqm(`${M(D)} ${MINUS} ${Mx(ex)}`, kp)) ];
      if(L === "mild") ps.push(PR("", "What percentage of the rise is kept?", kp / D * 100, eqp(`${Mx(kp)} ${DV} ${M(D)} ${X} 100`, kp / D * 100), { work:0 }));
      return { full:true, pc:L === "mild" ? 3 : 2, text:`${N}${jobBit(X0)} has a taxable income of <b>${M(X0)}</b> and gets a pay rise of <b>${M(D)}</b> a year.`, parts:withLabs(ps) };
    }
    if(L === "spicy" && i % 2 === 1){
      const th = pick([45000, 135000]), p = pick([3, 4, 5]), X0 = fresh(used, () => R(Math.ceil(th / (1 + p / 100)) + 50, th - 50)), D = r2(X0 * p / 100);
      const d1 = th - X0, d2 = r2(X0 + D - th), r1 = rowOf(X0).r, rr = rowOf(X0 + D).r, ex = r2(taxF(X0 + D) - taxF(X0)), kp = r2(D - ex);
      return { full:true, pc:2, text:`${N}${jobBit(X0)} has a taxable income of <b>${M(X0)}</b> and gets a <b>${p}%</b> pay rise.`, parts:withLabs([
        P$("", "How much is the pay rise?", D, eqm(`${dec(p / 100)} ${X} ${M(X0)}`, X0 * p / 100), { work:0 }),
        P$("", "How much extra income tax will " + N + " pay?", ex, `${eq(`${M(th)} ${MINUS} ${M(X0)}`, M(d1))} of the rise is at ${cts(r1)}; ${eqm(`${M(X0)} + ${Mx(D)} ${MINUS} ${M(th)}`, X0 + D - th)} is at ${cts(rr)}: ${eqm(`${M(d1)} ${X} ${dec(r1)} + ${Mx(d2)} ${X} ${dec(rr)}`, d1 * r1 + d2 * rr)}.`, { work:2 }),
        P$("", "How much of the rise does " + N + " keep?", kp, eqm(`${Mx(D)} ${MINUS} ${Mx(ex)}`, D - ex)),
        PR("", "What percentage of the rise is kept?", kp / D * 100, eqp(`${Mx(kp)} ${DV} ${Mx(D)} ${X} 100`, kp / D * 100), { work:0 }) ]) };
    }
    const th = pick([45000, 45000, 135000]), D = L === "medium" ? pick([2000, 3000, 4000, 5000]) : 1000, X0 = fresh(used, () => th - roundTo(D * (.25 + Math.random() * .5), 100));
    const pc = pieces(X0, X0 + D), ex = r2(pc.reduce((s, p) => s + p.t, 0)), kp = r2(D - ex);
    if(L === "medium") return { full:true, pc:3, text:`${N}${jobBit(X0)} has a taxable income of <b>${M(X0)}</b> and gets a pay rise of <b>${M(D)}</b> a year.`, parts:withLabs([
      P$("", `How much of the rise is over ${M(th)}?`, pc[1].d, `${eq(`${M(X0)} + ${M(D)}`, M(X0 + D))}; ${eq(`${M(X0 + D)} ${MINUS} ${M(th)}`, M(pc[1].d))}.`),
      P$("", "How much extra income tax will " + N + " pay?", ex, eqm(pc.map(p => `${M(p.d)} ${X} ${dec(p.r)}`).join(" + "), ex)),
      P$("", "How much of the rise does " + N + " keep?", kp, eqm(`${M(D)} ${MINUS} ${Mx(ex)}`, kp)) ]) };
    const T0 = tax(X0), T1 = tax(X0 + D);
    return { full:true, pc:2, text:`${N} has a taxable income of <b>${M(X0)}</b> and is offered a <b>${M(D)}</b> pay rise. A friend says: “Don't take it! Over ${M(th)}, all your income is taxed at the higher rate, so you'll be worse off.”`, parts:withLabs([
      P$("", "Find the tax before the rise.", T0, eqm(rowCalc(rowOf(X0), X0 - rowOf(X0).lo), T0)),
      P$("", "Find the tax after the rise.", T1, eqm(rowCalc(rowOf(X0 + D), X0 + D - rowOf(X0 + D).lo), T1)),
      P$("", "How much of the rise does " + N + " keep?", kp, `${eqm(`${Mx(T1)} ${MINUS} ${Mx(T0)}`, ex)} of extra tax; ${eqm(`${M(D)} ${MINUS} ${Mx(ex)}`, kp)}.`),
      PT("", "Explain to the friend why a pay rise never leaves you worse off.", `Only the dollars over ${M(th)} are taxed at the higher rate, and no rate is more than 45c in the dollar, so at least 55c of each extra dollar is kept.`, "", { lines:2 }) ]) };
  }

  /* =====================================================================
     G  PAYG FROM THE TAX TABLE — weekly, fortnightly, monthly
     ===================================================================== */
  function qPayg(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const pay = fresh(used, () => roundTo(R(800, 2400), 10)), w = wk(pay), a = R(1, 4);
      return { full:true, side:true, text:`${N} earns <b>${M(pay)}</b> a week.`, fig:(op, key) => atoHTML(pay, 6, a, key),
        parts:withLabs([ P$("", "How much tax is withheld each week?", w, `The row for ${M(pay)}: ${M(w)}.`, { work:0 }),
          P$("", `What is ${N}'s take-home pay each week?`, pay - w, eq(`${M(pay)} ${MINUS} ${M(w)}`, M(pay - w))) ]) };
    }
    if(L === "mild"){
      const f = fresh(used, () => roundTo(R(1700, 4800), 20)), E0 = f / 2, w = wk(E0), wf = 2 * w, a = R(1, 4);
      return { full:true, side:true, text:`${N} is paid <b>${M(f)}</b> a fortnight. To use the weekly tax table: halve the fortnightly pay, find the weekly amount, then double it.`,
        fig:(op, key) => atoHTML(E0, 6, a, key),
        parts:withLabs([ P$("", "What is half of the fortnightly pay?", E0, eq(`${M(f)} ${DV} 2`, M(E0)), { work:0 }),
          P$("", "How much tax is withheld each fortnight?", wf, `The row for ${M(E0)}: ${M(w)}; ${eq(`2 ${X} ${M(w)}`, M(wf))}.`),
          P$("", `What is ${N}'s take-home pay each fortnight?`, f - wf, eq(`${M(f)} ${MINUS} ${M(wf)}`, M(f - wf))) ]) };
    }
    if(L === "medium"){
      const m = fresh(used, () => roundTo(R(3800, 10500), 100)), E0 = weekOf(m, 12), w = wk(E0), wm = withFor(m, 12), a = R(1, 4);
      return { full:true, side:true, text:`${N} is paid <b>${M(m)}</b> a month. To use the weekly tax table: × 3 ÷ 13 for a week (ignore the cents), find the weekly amount, then × 13 ÷ 3 and round to the nearest dollar.`,
        fig:(op, key) => atoHTML(E0, 6, a, key),
        parts:withLabs([ P$("", "What is that as a weekly pay?", m * 3 / 13, eqm(`${M(m)} ${X} 3 ${DV} 13`, m * 3 / 13), { work:0, ans:`${M2(r2(m * 3 / 13))}: the row for ${M(E0)}` }),
          P$("", "How much tax is withheld each month?", wm, `The row for ${M(E0)}: ${M(w)}; ${eqn(`${M(w)} ${X} 13 ${DV} 3 ≈ ${M(wm)}`)}.`),
          P$("", `What is ${N}'s take-home pay each month?`, m - wm, eq(`${M(m)} ${MINUS} ${M(wm)}`, M(m - wm))) ]) };
    }
    /* spicy: a salary paid weekly; the table against an estimate from the tax rates */
    const Sal = fresh(used, () => R(48000, 128000)), pay = Sal / 52, E0 = Math.floor(pay), w = wk(E0), T = tax(Sal), Tp = r2(T / 52), mp = r2(.02 * pay), est = r2(Tp + mp), a = R(1, 4);
    return { full:true, side:true, text:`${N} earns a salary of <b>${M(Sal)}</b>, paid weekly. Round to the nearest cent.`,
      fig:(op, key) => atoHTML(E0, 6, a, key),
      parts:withLabs([ P$("", "What is the weekly pay?", pay, eqm(`${M(Sal)} ${DV} 52`, pay), { work:0 }),
        P$("", "How much tax is withheld each week (the table)?", w, `The row for ${M(E0)} (cents ignored): ${M(w)}.`, { work:0 }),
        P$("", "Estimate it from the tax rates: the year's tax ÷ 52, plus 2% of the weekly pay for the Medicare levy.", est, `${eqm(rowCalc(rowOf(Sal), Sal - rowOf(Sal).lo), T)}; ${eqm(`${Mx(T)} ${DV} 52`, T / 52)}; ${eqm(`0.02 ${X} ${M2(r2(pay))}`, .02 * pay)}; ${eqm(`${M2(Tp)} + ${M2(mp)}`, est)}.`, { work:2 }),
        PT("", "Why are they close but not the same?", `The table is this line rounded to the dollar (${Mx(Math.abs(r2(w - est)))} apart).`, "", { lines:1 }) ]) };
  }

  /* =====================================================================
     H  THE PAYSLIP — gross, tax withheld, take-home pay (and super)
     ===================================================================== */
  function qSlip(L, i, o, used){
    const N = person(used);
    const per = L === "sweet" ? 52 : L === "mild" ? 26 : L === "medium" ? 12 : 52;
    let Sal;
    if(L === "sweet") Sal = fresh(used, () => roundTo(R(800, 2400), 10)) * 52;
    else if(L === "mild") Sal = fresh(used, () => roundTo(R(1700, 4800), 20)) * 26;
    else if(L === "medium") Sal = fresh(used, () => roundTo(R(4000, 10500), 100)) * 12;
    else Sal = fresh(used, () => R(52000, 128000));
    const pay = Sal / per, E0 = weekOf(pay, per), w = wk(E0), wd = withFor(pay, per), net = r2(r2(pay) - wd), sup = r2(SUPER * r2(pay)), j = jobFor(Sal) || pick(JOBS.slice(4, 12));
    const D = payDates(per), pw = { 52:"week", 26:"fortnight", 12:"month" }[per], a = R(1, 4);
    const slip = { emp:EMPLOYER[j.k] || "Coastline Services", name:N, period:`${dlong(D.s)} – ${dlong(D.e)}`, date:dlong(D.pay), rows:[] };
    const parts = [];
    if(L === "sweet"){
      slip.rows = [["Gross pay", M(pay)], ["Tax withheld", null, M(wd)], ["Net pay", null, M2(net), "net"]];
      parts.push(P$("", "Use the tax table: how much tax is withheld?", wd, `The row for ${M(E0)}: ${M(w)}.`, { work:0 }),
        P$("", "What is the net (take-home) pay?", net, eq(`${M(pay)} ${MINUS} ${M(wd)}`, M(net)), { work:0 }));
    } else {
      slip.rows = [[`Gross pay (salary ${M(Sal)} ÷ ${per})`, null, M2(pay)], ["Tax withheld", null, M(wd)], ["Net pay", null, M2(net), "net"]];
      if(L !== "mild") slip.rows.push([`Super paid by the employer (${Math.round(SUPER * 100)}% of the gross)`, null, M2(sup), "sup"]);
      parts.push(P$("", `What is the gross pay each ${pw}?`, pay, eqm(`${M(Sal)} ${DV} ${per}`, pay), { work:0 }),
        P$("", "Use the tax table: how much tax is withheld?", wd, per === 26 ? `Half: ${eq(`${M(pay)} ${DV} 2`, M(pay / 2))}; the row for ${M(E0)}: ${M(w)}; ${eq(`2 ${X} ${M(w)}`, M(wd))}.`
          : per === 12 ? `${eqm(`${M(pay)} ${X} 3 ${DV} 13`, pay * 3 / 13)}: the row for ${M(E0)}: ${M(w)}; ${eqn(`${M(w)} ${X} 13 ${DV} 3 ≈ ${M(wd)}`)}.` : `The row for ${M(E0)} (cents ignored): ${M(w)}.`),
        P$("", "What is the net pay?", net, eqm(`${M2(r2(pay))} ${MINUS} ${M(wd)}`, net), { work:0 }));
      if(L !== "mild") parts.push(P$("", `The employer pays super of ${Math.round(SUPER * 100)}% of the gross pay on top. How much is that?`, sup, eqm(`0.12 ${X} ${M2(r2(pay))}`, SUPER * r2(pay)), { work:0 }));
      if(L === "spicy"){
        slip.ytd = [[`Pays this year`, String(D.count)], ["Gross year to date", null, M2(r2(D.count * r2(pay)))], ["Tax year to date", null, M(D.count * wd)]];
        parts.push(P$("", `This is pay number ${D.count} since 1 July. What are the gross pay and the tax withheld so far this year?`, r2(D.count * r2(pay)),
          `${eqm(`${D.count} ${X} ${M2(r2(pay))}`, D.count * r2(pay))}; ${eq(`${D.count} ${X} ${M(wd)}`, M(D.count * wd))}.`, { ans:`${M2(r2(D.count * r2(pay)))} gross; ${M(D.count * wd)} tax`, ansLab:null, lines:1, work:1 }));
      }
    }
    return { full:true, side:true, wideFig:true, text:`Complete ${N}'s payslip.${L === "sweet" ? "" : ` ${N} is paid each ${pw}.`}${per === 26 ? " For the weekly tax table: halve the pay, look it up, then double the amount." : per === 12 ? " For the weekly tax table: × 3 ÷ 13 for a week (ignore the cents), look it up, then × 13 ÷ 3 to the nearest dollar." : ""}`,
      fig:(op, key) => payslipHTML(slip, key), tbl:(op, key) => atoHTML(E0, 5, Math.min(a, 3), key), parts:withLabs(parts) };
  }

  /* =====================================================================
     I  THE MEDICARE LEVY AND THE TAX RETURN — refund or bill?
     ===================================================================== */
  function qReturn(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const Xt = fresh(used, () => R(40, 130) * 1000), Mv = medi(Xt), T = tax(Xt);
      return { full:true, pc:3, text:`${N}${jobBit(Xt)} has a taxable income of <b>${M(Xt)}</b>. The Medicare levy is 2% of taxable income.`, parts:withLabs([
        P$("", "How much is the Medicare levy?", Mv, eq(`0.02 ${X} ${M(Xt)}`, M(Mv))),
        P$("", "Find the income tax.", T, eqm(rowCalc(rowOf(Xt), Xt - rowOf(Xt).lo), T)),
        P$("", "How much is owed altogether?", r2(T + Mv), eqm(`${Mx(T)} + ${M(Mv)}`, T + Mv)) ]) };
    }
    if(L === "mild"){
      const S0 = fresh(used, () => R(50, 130) * 1000), D = R(8, 35) * 100, Xt = S0 - D, T = tax(Xt), Mv = medi(Xt);
      return { full:true, pc:2, text:`${N}${jobBit(S0)} earns a salary of <b>${M(S0)}</b> and claims <b>${M(D)}</b> of deductions. The Medicare levy is 2% of taxable income.`, parts:withLabs([
        P$("", "What is the taxable income?", Xt, eq(`${M(S0)} ${MINUS} ${M(D)}`, M(Xt))),
        P$("", "How much income tax and Medicare levy are owed for the year?", r2(T + Mv), `${eqm(rowCalc(rowOf(Xt), Xt - rowOf(Xt).lo), T)}; ${eqm(`0.02 ${X} ${M(Xt)}`, Mv)}; ${eqm(`${Mx(T)} + ${Mx(Mv)}`, T + Mv)}.`, { work:3 }) ]) };
    }
    /* a salary paid weekly with tax withheld; deductions (and, on Spicy, bank interest) at tax time */
    const wk0 = fresh(used, () => L === "medium" ? roundTo(R(1350, 2500), 10) : R(1350, 2500)), S0 = wk0 * 52, w = wk(wk0) != null ? wk(wk0) : Math.round((tax(S0) + medi(S0)) / 52);
    const Dg = L === "medium" ? roundTo(R(400, 3200), 10) : R(400, 3200), I = L === "spicy" ? R(800, 4800) : Math.random() < .5 ? roundTo(R(800, 4800), 10) : 0, Xt = S0 + I - Dg, Wd = 52 * w, T = tax(Xt), Mv = medi(Xt), due = r2(T + Mv), diff = r2(Wd - due);
    const res = diff >= 0 ? `A refund of ${Mx(diff)}` : `A tax bill of ${Mx(-diff)}`;
    return { full:true, pc:2, text:`${N} earns a salary of <b>${M(S0)}</b>, paid weekly, and <b>${M(w)}</b> is withheld each week (52 pays).${I ? ` ${N} also earned <b>${M(I)}</b> of bank interest, with no tax withheld.` : ""} At tax time ${N} claims <b>${M(Dg)}</b> of deductions. The Medicare levy is 2% of taxable income.`, parts:withLabs([
      P$("", "How much tax was withheld over the year?", Wd, eq(`52 ${X} ${M(w)}`, M(Wd))),
      P$("", "What is the taxable income?", Xt, eq(I ? `${M(S0)} + ${M(I)} ${MINUS} ${M(Dg)}` : `${M(S0)} ${MINUS} ${M(Dg)}`, M(Xt))),
      P$("", "How much income tax and Medicare levy are owed?", due, `${eqm(rowCalc(rowOf(Xt), Xt - rowOf(Xt).lo), T)}; ${eqm(`0.02 ${X} ${M(Xt)}`, Mv)}; ${eqm(`${Mx(T)} + ${Mx(Mv)}`, due)}.`, { work:2 }),
      P$("", `Does ${N} get a refund or a tax bill, and how much?`, Math.abs(diff), diff >= 0 ? `More was withheld than is owed: ${eqm(`${M(Wd)} ${MINUS} ${Mx(due)}`, diff)}.` : `Less was withheld than is owed: ${eqm(`${Mx(due)} ${MINUS} ${M(Wd)}`, -diff)}.`, { ans:res, ansLab:null, lines:1 }) ]) };
  }

  /* =====================================================================
     J  WORK BACKWARDS — from the tax to the income
     ===================================================================== */
  function qBack(L, i, o, used){
    const N = person(used);
    if(L === "sweet"){
      const X0 = fresh(used, () => incomeRow(1, 1000)), T = tax(X0), over = X0 - 18200;
      return { full:true, pc:2, text:`${N} paid <b>${Mx(T)}</b> in income tax. ${N}'s taxable income is between $18,201 and $45,000.`, parts:withLabs([
        P$("", `How many dollars were taxed at ${cts(rows(YR)[1].r)}? (tax ÷ ${dec(rows(YR)[1].r)})`, over, eq(`${Mx(T)} ${DV} ${dec(rows(YR)[1].r)}`, M(over))),
        P$("", "What is the taxable income?", X0, eq(`$18,200 + ${M(over)}`, M(X0))) ]) };
    }
    if(L === "mild"){
      const X0 = fresh(used, () => incomeRow(2, 100)), Rw = rowOf(X0), T = tax(X0), part = r2(T - Rw.base), over = X0 - Rw.lo;
      return { full:true, pc:3, text:`${N} paid <b>${Mx(T)}</b> in income tax.`, parts:withLabs([
        P$("", `How much of the tax came from the dollars over ${M(Rw.lo)}?`, part, `${Mx(T)} is more than ${M(Rw.base)} (the tax on the first ${M(Rw.lo)}): ${eqm(`${Mx(T)} ${MINUS} ${M(Rw.base)}`, part)}.`),
        P$("", `How many dollars over ${M(Rw.lo)} is that?`, over, eq(`${Mx(part)} ${DV} ${dec(Rw.r)}`, M(over))),
        P$("", "What is the taxable income?", X0, eq(`${M(Rw.lo)} + ${M(over)}`, M(X0))) ]) };
    }
    if(L === "medium"){
      const X0 = fresh(used, () => incomeRow(pick([2, 3]), 100)), Rw = rowOf(X0), T = tax(X0), D = R(8, 30) * 100, s = r2(D * Rw.r);
      return { full:true, pc:2, text:`${N} paid <b>${Mx(T)}</b> in income tax.`, parts:withLabs([
        P$("", "What was the taxable income?", X0, `${eqm(`${Mx(T)} ${MINUS} ${M(Rw.base)}`, T - Rw.base)}; ${eq(`${Mx(r2(T - Rw.base))} ${DV} ${dec(Rw.r)}`, M(X0 - Rw.lo))}; ${eq(`${M(Rw.lo)} + ${M(X0 - Rw.lo)}`, M(X0))}.`, { work:3 }),
        P$("", `A deduction saved ${N} ${Mx(s)} of tax, all at ${cts(Rw.r)} in the dollar. How big was the deduction?`, D, eq(`${Mx(s)} ${DV} ${dec(Rw.r)}`, M(D))) ]) };
    }
    const X0 = fresh(used, () => incomeRow(pick([2, 3, 4]), 1)), Rw = rowOf(X0), T = tax(X0);
    const ps = [ P$("", "What was the taxable income?", X0, `${eqm(`${Mx(T)} ${MINUS} ${M(Rw.base)}`, T - Rw.base)}; ${eq(`${Mx(r2(T - Rw.base))} ${DV} ${dec(Rw.r)}`, M(X0 - Rw.lo))}; ${eq(`${M(Rw.lo)} + ${M(X0 - Rw.lo)}`, M(X0))}.`, { work:3 }) ];
    let fig = null;
    if(hasTable()){
      /* the weekly tax table read backwards: every weekly pay with the same amount withheld */
      let E0 = R(900, 2400); for(let t = 0; t < 40 && !(wk(E0 - 1) === wk(E0) || wk(E0 + 1) === wk(E0)); t++) E0 = R(900, 2400);
      const w = wk(E0); let lo = E0, hi = E0; while(wk(lo - 1) === w) lo--; while(wk(hi + 1) === w) hi++;
      const a = R(1, 2), n = Math.max(hi - lo + 4, 6), hiRows = []; for(let e = lo; e <= hi; e++) hiRows.push(e);
      fig = (op, key) => atoHTML(lo, n, a, key, hiRows);
      ps.push(PT("", `${N}'s friend has <b>${M(w)}</b> withheld each week. Use the tax table extract: what could the friend's weekly pay be?`,
        lo === hi ? `${M(lo)} to ${M(lo)}.99` : `From ${M(lo)} to ${M(hi)}.99`, `Every row from ${M(lo)} to ${M(hi)} withholds ${M(w)} (cents are ignored).`, { lines:1 }));
    }
    return { full:true, side:!!fig, pc:2, text:`${N} paid <b>${Mx(T)}</b> in income tax.`, fig, parts:withLabs(ps) };
  }

  /* =====================================================================
     K  SPOT THE MISTAKE
     ===================================================================== */
  const MKINDS = [["myth", 0], ["base", 0], ["levy", 0], ["dedTax", 1], ["half", 1], ["cents", 1], ["month4", 2], ["whole", 2], ["netLevy", 2], ["medi", 3], ["riseAll", 3], ["avgSave", 3]];
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  function qMistake(L, i, o, used){
    const N = person(used), lvi = LVI[L];
    const ok = k => hasTable() || !["half", "cents", "month4", "netLevy"].includes(k);
    const pool = MKINDS.filter(m => m[1] <= lvi && ok(m[0])).map(m => m[0]), fr = MKINDS.filter(m => m[1] === lvi && ok(m[0])).map(m => m[0]);
    if(!used.mk || !used.mk.length) used.mk = shuffle(pool);
    let k = i % 2 === 0 && fr.length ? pick(fr) : used.mk.pop();
    if(used.has("mk:" + k)){ const alt = pool.find(x => !used.has("mk:" + x)); if(alt) k = alt; }
    used.add("mk:" + k);
    let intro, work, fix, right;
    if(k === "myth"){
      const X0 = R(46, 58) * 1000, T = tax(X0), P2 = rows(YR)[2];
      intro = `${N}'s taxable income is ${M(X0)}. ${N} said: “I'm in the 30c bracket, so all my income is taxed at 30c.”`;
      work = `0.30 ${X} ${M(X0)} = ${M(.3 * X0)}`;
      fix = "Only the dollars over $45,000 are taxed at 30c. The first $45,000 is taxed by the earlier rows: the table's start amount covers it.";
      right = P$("", "Find the correct tax.", T, eqm(rowCalc(P2, X0 - 45000), T));
    } else if(k === "base"){
      const X0 = incomeRow(2, 1000), P2 = rows(YR)[2], T = tax(X0), part = .3 * (X0 - 45000);
      intro = `${N} worked out the income tax on a taxable income of ${M(X0)}:`;
      work = `${M(X0)} ${MINUS} $45,000 = ${M(X0 - 45000)}<br>0.30 ${X} ${M(X0 - 45000)} = ${M(part)}`;
      fix = `That is only the tax on the dollars over $45,000. The ${M(P2.base)} of tax on the first $45,000 is missing.`;
      right = P$("", "Find the correct tax.", T, eqm(`${M(P2.base)} + ${M(part)}`, T));
    } else if(k === "levy"){
      const X0 = R(40, 120) * 1000;
      intro = `${N} worked out the Medicare levy (2%) on a taxable income of ${M(X0)}:`;
      work = `0.2 ${X} ${M(X0)} = ${M(.2 * X0)}`;
      fix = "2% is 2 hundredths: 0.02, not 0.2. (0.2 is 20%.)";
      right = P$("", "Find the correct levy.", medi(X0), eq(`0.02 ${X} ${M(X0)}`, M(medi(X0))));
    } else if(k === "dedTax"){
      const G = incomeRow(2, 1000), D = R(10, 30) * 100, T0 = tax(G), T1 = tax(G - D);
      intro = `${N} earned ${M(G)} and can claim ${M(D)} of deductions. ${N} worked out the tax:`;
      work = `Tax on ${M(G)} = ${Mx(T0)}<br>${Mx(T0)} ${MINUS} ${M(D)} = ${Mx(r2(T0 - D))}`;
      fix = "Deductions come off the income, not the tax. The tax is worked out on the taxable income.";
      right = P$("", "Find the correct tax.", T1, `${eq(`${M(G)} ${MINUS} ${M(D)}`, M(G - D))}; ${eqm(rowCalc(rowOf(G - D), G - D - rowOf(G - D).lo), T1)}.`);
    } else if(k === "half"){
      const f = roundTo(R(1700, 4800), 20), E0 = f / 2, w = wk(E0);
      intro = `${N} is paid ${M(f)} a fortnight. ${N} used the weekly tax table like this:`;
      work = `${M(f)} ${DV} 2 = ${M(E0)}<br>Row for ${M(E0)}: ${M(w)}<br>Tax withheld each fortnight = ${M(w)}`;
      fix = "That is the tax for one week. A fortnight is two weeks: double it.";
      right = P$("", "Find the correct tax for the fortnight.", 2 * w, eq(`2 ${X} ${M(w)}`, M(2 * w)));
    } else if(k === "cents"){
      let pay, E0; for(let t = 0; t < 200; t++){ pay = r2(R(90000, 240000) / 100); E0 = Math.floor(pay); if(pay - E0 >= .5 && wk(E0 + 1) !== wk(E0)) break; }
      intro = `${N} earns ${M2(pay)} a week. ${N} read the weekly tax table like this:`;
      work = `${M2(pay)} rounds to ${M(E0 + 1)}<br>Row for ${M(E0 + 1)}: ${M(wk(E0 + 1))}`;
      fix = "The table ignores the cents: use the row for the whole dollars, not the dollars rounded up.";
      right = P$("", `Find the correct tax withheld. (The row for ${M(E0)} is ${M(wk(E0))}.)`, wk(E0), `The row for ${M(E0)}: ${M(wk(E0))}.`, { work:0 });
    } else if(k === "month4"){
      const m = roundTo(R(3800, 10500), 100), E0 = weekOf(m, 12);
      intro = `${N} is paid ${M(m)} a month. To use the weekly tax table, ${N} found a week's pay:`;
      work = `${M(m)} ${DV} 4 = ${M(m / 4)}`;
      fix = "A month is not 4 weeks: 52 weeks ÷ 12 months is 4⅓ weeks. A week's pay is the monthly pay × 3 ÷ 13.";
      right = P$("", "Find the correct weekly pay.", m * 3 / 13, eqm(`${M(m)} ${X} 3 ${DV} 13`, m * 3 / 13), { work:0, ans:`${M2(r2(m * 3 / 13))}: the row for ${M(E0)}` });
    } else if(k === "whole"){
      const G = incomeRow(pick([2, 3]), 100), D = R(15, 40) * 100, T1 = tax(G - D);
      intro = `${N} earns ${M(G)} and claims ${M(D)} of deductions. ${N} worked out the tax:`;
      work = `Tax on ${M(G)}: ${rowCalc(rowOf(G), G - rowOf(G).lo)} = ${Mx(tax(G))}`;
      fix = "Tax is on the taxable income, after the deductions come off.";
      right = P$("", "Find the correct tax.", T1, `${eq(`${M(G)} ${MINUS} ${M(D)}`, M(G - D))}; ${eqm(rowCalc(rowOf(G - D), G - D - rowOf(G - D).lo), T1)}.`);
    } else if(k === "netLevy"){
      const pay = roundTo(R(900, 2400), 10), w = wk(pay), lv = r2(.02 * pay);
      intro = `${N} earns ${M(pay)} a week, and the tax table says ${M(w)} is withheld. ${N} worked out the take-home pay:`;
      work = `${M(pay)} ${MINUS} ${M(w)} ${MINUS} 2% of ${M(pay)} = ${Mx(r2(pay - w - lv))}`;
      fix = "The tax table already includes the Medicare levy. Taking 2% off again counts it twice.";
      right = P$("", "Find the correct take-home pay.", pay - w, eq(`${M(pay)} ${MINUS} ${M(w)}`, M(pay - w)));
    } else if(k === "medi"){
      const wk0 = roundTo(R(1350, 2500), 10), S0 = wk0 * 52, w = hasTable() ? wk(wk0) : Math.round((tax(S0) + medi(S0)) / 52), D = roundTo(R(500, 3000), 10), Xt = S0 - D, Wd = 52 * w, T = tax(Xt), due = r2(T + medi(Xt)), d = r2(Wd - due);
      intro = `${N} earns ${M(S0)}, had ${M(w)} withheld each week (52 pays) and claims ${M(D)} of deductions. ${N} worked out the refund:`;
      work = `52 ${X} ${M(w)} = ${M(Wd)}<br>Tax on ${M(Xt)} = ${Mx(T)}<br>Refund = ${M(Wd)} ${MINUS} ${Mx(T)} = ${Mx(r2(Wd - T))}`;
      fix = "The tax withheld includes the Medicare levy, so compare it with the tax + the 2% levy on the taxable income.";
      right = P$("", "Find the correct refund or bill.", Math.abs(d), `${eqm(`0.02 ${X} ${M(Xt)}`, medi(Xt))}; ${eqm(`${Mx(T)} + ${Mx(medi(Xt))}`, due)}; ${d >= 0 ? eqm(`${M(Wd)} ${MINUS} ${Mx(due)}`, d) : eqm(`${Mx(due)} ${MINUS} ${M(Wd)}`, -d)}.`, { ans:d >= 0 ? `A refund of ${Mx(d)}` : `A tax bill of ${Mx(-d)}`, ansLab:null, lines:1 });
    } else if(k === "riseAll"){
      const X0 = 45000 - pick([200, 400, 500, 600, 800]), D = 1000, T0 = tax(X0), pc = pieces(X0, X0 + D), ex = r2(pc.reduce((s, p) => s + p.t, 0));
      intro = `${N} earns ${M(X0)} and gets a ${M(D)} pay rise, taking ${N} over $45,000. ${N} worked out the extra tax:`;
      work = `New tax: 0.30 ${X} ${M(X0 + D)} = ${M(.3 * (X0 + D))}<br>Extra tax = ${M(.3 * (X0 + D))} ${MINUS} ${Mx(T0)} = ${Mx(r2(.3 * (X0 + D) - T0))}`;
      fix = "That taxes all the income at 30c. Only the dollars over $45,000 are taxed at 30c.";
      right = P$("", "Find the correct extra tax.", ex, eqm(pc.map(p => `${M(p.d)} ${X} ${dec(p.r)}`).join(" + "), ex));
    } else {      /* avgSave: a deduction saved at the average rate */
      const G = incomeRow(pick([2, 3]), 1000), D = R(10, 30) * 100, Rw = rowOf(G - D), av = tax(G) / G, s = r2(D * Rw.r);
      intro = `${N} earns ${M(G)} and pays ${Mx(tax(G))} in tax: an average rate of ${pc1(av * 100)}. ${N} worked out what a ${M(D)} deduction saves:`;
      const avR = +av.toFixed(3);
      work = `${avR} ${X} ${M(D)} = ${Mx(r2(avR * D))}`;
      fix = `A deduction comes off the top dollars, which are taxed at the marginal rate (${cts(Rw.r)}), not the average rate.`;
      right = P$("", "Find the correct saving.", s, eqm(`${M(D)} ${X} ${dec(Rw.r)}`, s));
    }
    return { full:true, pc:2, said:{ intro, work }, mk:k, parts:withLabs([ PT("", "What went wrong?", fix, "", { lines:2 }), right ]) };
  }

  /* =====================================================================
     L  FLUENCY
     ===================================================================== */
  const FKINDS = ["tax", "tax", "levy", "taxable", "week", "fort", "extra", "save"];
  function qFluency(L, i, o, used){
    if(!used.fk || !used.fk.length) used.fk = shuffle(FKINDS);
    const k = used.fk.pop(), st = L === "sweet" ? 1000 : L === "mild" ? 100 : 1;
    const F = (expr, v, why) => ({ expr, val:r2(v), vk:"$", ans:Mx(r2(v)), why });
    if(k === "tax"){ const X0 = incomeRow(L === "sweet" ? pick([1, 2]) : pick([1, 2, 3]), st), Rw = rowOf(X0); return F(`Tax on ${M(X0)}`, tax(X0), eqm(rowCalc(Rw, X0 - Rw.lo), tax(X0))); }
    if(k === "levy"){ const X0 = L === "sweet" ? R(40, 130) * 1000 : R(400, 1300) * 100; return F(`2% Medicare levy on ${M(X0)}`, medi(X0), eqm(`0.02 ${X} ${M(X0)}`, medi(X0))); }
    if(k === "taxable"){ const G = incomeRow(2, st), D = R(8, 38) * (L === "sweet" ? 100 : 10); return F(`${M(G)} income, ${M(D)} deductions: taxable income`, G - D, eq(`${M(G)} ${MINUS} ${M(D)}`, M(G - D))); }
    if(k === "week"){ const w = roundTo(R(800, 2400), L === "sweet" ? 10 : 1); return F(`${M(52 * w)} a year, per week`, w, eq(`${M(52 * w)} ${DV} 52`, M(w))); }
    if(k === "fort"){ const f = roundTo(R(1700, 4800), L === "sweet" ? 20 : 2); return F(`${M(26 * f)} a year, per fortnight`, f, eq(`${M(26 * f)} ${DV} 26`, M(f))); }
    if(k === "extra"){ const Rw = rows(YR)[pick([2, 3])], D = pick([1000, 2000, 2500, 3000, 4000]); return F(`Extra tax on a ${M(D)} rise taxed at ${cts(Rw.r)}`, D * Rw.r, eqm(`${M(D)} ${X} ${dec(Rw.r)}`, D * Rw.r)); }
    const Rw = rows(YR)[pick([1, 2, 3])], D = R(5, 30) * 100; return F(`Tax saved by a ${M(D)} deduction at ${cts(Rw.r)}`, D * Rw.r, eqm(`${M(D)} ${X} ${dec(Rw.r)}`, D * Rw.r));
  }
