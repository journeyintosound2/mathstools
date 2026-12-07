  /* =====================================================================
     PAYING OVER TIME — WORKSHEET CREATOR: the question bank (2026-12-07).
     MA5-FIN-C-01 (spending money), built beside the teaching tool
     (interactive-tools/stage-5/number/paying-over-time/) and its Student Quiz.

     The tool's idea runs through the paper: every way to pay is a STAIRCASE
     of payments against the cash price. The total paid is the top of the
     last step; whatever is above the price line is the cost of having it now.
     A flat rate is simple interest on the amount borrowed for the whole
     term; a small loan's fees are capped by law (20% to set up, 4% a month,
     loans of $2,000 or less); renting household goods is capped at the price
     + 4% of it a month; pay in 4 costs only the price if every payment is on
     time. Saving up costs the least and takes the longest. And the paper
     asks students to JUDGE: which plan costs less, which way to pay suits a
     person who needs it now, can wait, or can only pay so much a fortnight.

     The businesses, the rules, the items, the schedules (prep) and the ways
     to pay (buildOptions) are COPIED from the teaching tool below, so a
     paper, the quiz and the board agree. Every business is invented.
     Every date is worked out from the day the paper is made.

     Every key reason is written as checkable equations (eq()/eqm()); the
     automated check re-evaluates every one of them.
     ===================================================================== */

  /* ---------- the teaching tool's engine (COPIED from tools/tool-shell/src/paying-over-time.html:
     helpers, money, dates, the businesses and the rules, people and things, schedules, prep(), the ways to pay) ---------- */
  const fr = () => false;      /* the board's "friendly numbers" switch: the paper chooses its own numbers by level */
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const roundTo = (v, s) => Math.round(v / s) * s;
  const near = (a, b) => Math.abs(a - b) < 1e-6;

  /* ---------------- money: dollars, to the cent only when there are cents ---------------- */
  const r2 = v => Math.round(v * 100 + (v >= 0 ? 1e-6 : -1e-6)) / 100;
  function money(v, dp){
    const neg = v < -.004, a = Math.abs(r2(v));
    let d = Math.floor(a + 1e-9), c = Math.round((a - d) * 100); if(c === 100){ d++; c = 0; }
    return (neg ? "−" : "") + "$" + d.toLocaleString("en-AU") + (c || dp === 2 ? "." + String(c).padStart(2, "0") : "");
  }
  const M = v => money(v), M2 = v => money(v, 2);
  const hasC = v => Math.abs(r2(v) - Math.round(r2(v))) > .004;
  const Mx = v => hasC(v) ? M2(v) : M(v);
  const exact = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
  const eqS = v => exact(v) ? "=" : "≈";
  const pct1 = v => (+(v * 100).toFixed(1)).toLocaleString("en-AU") + "%";
  const pct0 = v => Math.round(v * 100) + "%";
  const pctR = v => { const p = v * 100; return (near(p, Math.round(p)) ? Math.round(p) : +p.toFixed(1)) + "%"; };
  const nb = s => String(s).replace(/ /g, "&nbsp;");
  const A$ = v => `<b class="cA">${v}</b>`;
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const yrsW = y => near(y, 1) ? "1 year" : near(y, .5) ? "half a year" : near(y, .25) ? "a quarter of a year" : (+y.toFixed(2)) + " years";

  /* ---------------- dates: everything is dated from the day the page is opened ---------------- */
  const TODAY = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); })();
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayAt = t => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + Math.round(t));
  const daysTo = d => Math.round((d - TODAY) / 864e5);
  function addMonths(k){ const y = TODAY.getFullYear(), m = TODAY.getMonth() + k, day = TODAY.getDate(); return new Date(y, m, Math.min(day, new Date(y, m + 1, 0).getDate())); }
  const PER = {
    week:{ yr:52, w:"week", ly:"weekly", pl:"weeks", a:"a week" },
    fortnight:{ yr:26, w:"fortnight", ly:"fortnightly", pl:"fortnights", a:"a fortnight" },
    month:{ yr:12, w:"month", ly:"monthly", pl:"months", a:"a month" }
  };
  const tOf = (per, k) => per === "week" ? 7 * k : per === "fortnight" ? 14 * k : daysTo(addMonths(k));
  const fmtD = d => `${WD[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}${d.getFullYear() !== TODAY.getFullYear() ? " " + d.getFullYear() : ""}`;
  const fmtT = t => t <= 0 ? "today" : fmtD(dayAt(t));
  const fmtTc = t => t <= 0 ? "Today" : fmtD(dayAt(t));
  const longD = d => `${d.getDate()} ${MONL[d.getMonth()]} ${d.getFullYear()}`;
  const durW = days => { const w = Math.round(days / 7); if(days < 60) return `${w} week${w === 1 ? "" : "s"}`; const m = Math.round(days / 30.44); return m < 24 ? `${m} months` : `${+(days / 365.25).toFixed(1)} years`; };

  /* ---------------- the businesses (all invented) and the rules (checked 7 Dec 2026) ---------------- */
  const BIZ = {
    store:{ n:"Bayside Home & Electrical", s:"Buy now on easy terms", c:"var(--price)" },
    quokka:{ n:"Quokka Pay", s:"Pay in 4, every 2 weeks", c:"var(--o-bnpl)" },
    lyre:{ n:"Lyrebird Flex", s:"A spending account, no interest", c:"var(--o-bnpl)" },
    gecko:{ n:"Gecko Cash", s:"Small loans, money today", c:"var(--o-loan)" },
    wombat:{ n:"Wombat Rentals", s:"Rent appliances by the week", c:"var(--cap)" }
  };
  const LATE1 = 12, LATE2 = 6, LATECAP = .25;      /* Quokka Pay's own terms (invented): $12, then $6 more a week later, never more than 25% of the price */
  const SACC_EST = .2, SACC_MON = .04;              /* the legal caps for loans of $2,000 or less, 16 days to 1 year (National Credit Code s 31A) */
  const LEASE_MON = .04;                            /* consumer leases of household goods: total ≤ base price + 4% of it per month, up to 48 months */
  const LAYBY_FEE = 10, TERMS_RATE = .199;


  /* ---------------- people and things ---------------- */
  const NAMES = ["Priya","Marco","Amira","Jordan","Mia","Tane","Leo","Aisha","Noah","Grace","Hassan","Ella","Kai","Zara","Oliver","Sana","Billy","Chloe","Ben","Lily","Nadia","Jo","Ruben","Mei","Liam","Ava","Omar","Isla","Jack","Ruby"];
  const ITEMS_A = [ { n:"fridge", lo:1199, hi:2399 }, { n:"washing machine", lo:799, hi:1499 }, { n:"lounge suite", lo:1499, hi:3299 }, { n:"TV", lo:899, hi:2699 },
    { n:"laptop", lo:999, hi:2199 }, { n:"mattress", lo:899, hi:1999 }, { n:"e-bike", lo:1799, hi:3199 }, { n:"dining setting", lo:999, hi:2199 },
    { n:"air conditioner", lo:1199, hi:2299 }, { n:"barbecue", lo:799, hi:1499 } ];
  const ITEMS_B = [ { n:"pair of sneakers", lo:120, hi:260 }, { n:"pair of headphones", lo:149, hi:399 }, { n:"pair of school shoes", lo:99, hi:179 }, { n:"jacket", lo:89, hi:249 },
    { n:"gaming headset", lo:79, hi:199 }, { n:"concert ticket", lo:129, hi:289 }, { n:"skateboard", lo:89, hi:219 }, { n:"pair of earbuds", lo:79, hi:299 } ];
  const ITEMS_CHEAP = [ { n:"phone case", lo:28, hi:56 }, { n:"T-shirt", lo:30, hi:55 }, { n:"cap", lo:30, hi:48 }, { n:"pair of socks", lo:28, hi:40 } ];
  const ITEMS_ACCT = [ { n:"phone", lo:499, hi:1199 }, { n:"laptop", lo:599, hi:1299 }, { n:"bike", lo:399, hi:999 }, { n:"gaming console", lo:499, hi:899 }, { n:"tablet", lo:449, hi:999 } ];
  const PURPOSE = ["a car repair", "an overdue electricity bill", "the car's registration", "a dentist's bill", "a new phone screen", "moving house", "a vet bill"];
  const ITEMS_LEASE = [ { n:"washing machine", lo:699, hi:1199 }, { n:"fridge", lo:899, hi:1599 }, { n:"TV", lo:699, hi:1399 }, { n:"laptop", lo:799, hi:1399 }, { n:"clothes dryer", lo:599, hi:999 } ];
  const ITEMS_ESS = [ { n:"fridge", why:"The fridge has stopped working.", lo:799, hi:1299 }, { n:"washing machine", why:"The washing machine has broken down.", lo:649, hi:999 },
    { n:"car repair", why:"The car needs a repair to get to work.", lo:700, hi:1400, svc:true }, { n:"laptop for school", why:"A laptop is needed for school.", lo:699, hi:1199 } ];
  const ITEMS_WANT = [ { n:"phone", why:"The new phone is out.", lo:899, hi:1299 }, { n:"gaming console", why:"A new gaming console is out.", lo:599, hi:799 },
    { n:"bike", why:"A good bike would be great for the summer.", lo:499, hi:899 }, { n:"electric guitar and amp", why:"Guitar lessons start next term.", lo:599, hi:999 } ];
  const priceIn = (it, step) => roundTo(rnd(it.lo, it.hi), step || 10) - 1;
  const an = s => /^[aeiou]/i.test(s) ? "an " + s : "a " + s;
  const theItem = s => s.replace(/^pair of /, "");

  /* ---------------- schedules: who pays what, when ----------------
     An entry is { t (days from today), parts:[{ v, k }] } with k = dep | pay | fee (interest or a fee inside a repayment) | est (a fee of its own) | late.
     prep() works every number out, so a question can be rebuilt at any time. */
  const sumParts = e => e.parts.reduce((s, p) => s + p.v, 0);
  const entry = (t, parts, x) => Object.assign({ t, parts }, x || {});
  function savePlan(first, R, per, P, startK){
    const out = []; let c = 0, k = startK || 0;
    if(first > 0){ out.push(entry(0, [{ v:Math.min(first, P), k:"pay" }])); c = Math.min(first, P); }
    while(c < P - 1e-9){ k++; const v = Math.min(R, r2(P - c)); out.push(entry(tOf(per, k), [{ v, k:"pay" }])); c = r2(c + v); if(k > 600) break; }
    return out;
  }
  function owePlan(B, sch){ /* the amount borrowed still owed: down by the price part of each repayment */
    const out = []; sch.forEach(e => { const p = e.parts.filter(x => x.k === "pay").reduce((s, x) => s + x.v, 0); if(p > 0 && e.t > 0) out.push(entry(e.t, [{ v:p, k:"pay" }])); });
    return out;
  }
  function prep(q){
    const n = { sch:{} };
    if(q.mode === "A"){
      if(q.type === "free"){
        n.R0 = fr() || exact(q.P / q.N) ? q.P / q.N : r2(q.P / q.N); n.last0 = r2(q.P - (q.N - 1) * n.R0);
        n.sch.main = [entry(0, [{ v:q.est, k:"est" }], { lab:"Establishment fee" })];
        for(let k = 1; k <= q.N; k++) n.sch.main.push(entry(tOf("month", k), [{ v:k === q.N ? n.last0 : n.R0, k:"pay" }, { v:q.mf, k:"fee" }]));
        n.fees = r2(q.est + q.N * q.mf); n.tot = r2(q.P + n.fees); n.ext = n.fees; n.per = "month";
        n.sv = r2(n.R0 + q.mf); n.sch.save = savePlan(0, n.sv, "month", q.P);
      } else {
        n.per = q.per; n.B = r2(q.P - q.d); n.yrs = q.N / PER[q.per].yr;
        if(q.type === "repay"){ n.I = r2(n.B * q.rate * n.yrs); n.TR = r2(n.B + n.I); n.Rraw = n.TR / q.N; n.R = r2(n.Rraw); }
        else n.R = q.R;
        n.pp = n.B / q.N;
        n.sch.main = [entry(0, [{ v:q.d, k:"dep" }], { lab:"Deposit" })];
        for(let k = 1; k <= q.N; k++) n.sch.main.push(entry(tOf(q.per, k), [{ v:n.pp, k:"pay" }, { v:n.R - n.pp, k:"fee" }]));
        n.paid = r2(q.N * n.R); n.tot = r2(q.d + n.paid); n.ext = r2(n.tot - q.P);
        n.pAll = n.ext / n.B; n.flat = n.pAll / n.yrs;
        n.avg = n.B * (q.N + 1) / (2 * q.N); n.real = n.ext / (n.avg * n.yrs);
        n.sch.save = savePlan(q.d, n.R, q.per, q.P);
        n.sch.owe = owePlan(n.B, n.sch.main);
      }
    }
    else if(q.mode === "B"){
      if(q.type === "acct"){
        const run = R => { const out = []; let b = q.P, k = 0; while(b > 1e-9 && k < 400){ k++; b = r2(b + q.F); const p = Math.min(R, b); out.push(entry(tOf("month", k), [{ v:r2(p - q.F), k:"pay" }, { v:q.F, k:"fee" }])); b = r2(b - p); } return out; };
        n.sch.main = run(q.R); n.sch.alt = run(q.R2);
        n.K = n.sch.main.length; n.K2 = n.sch.alt.length; n.last = r2(sumParts(n.sch.main[n.K - 1])); n.last2 = r2(sumParts(n.sch.alt[n.K2 - 1]));
        n.fees = r2(n.K * q.F); n.fees2 = r2(n.K2 * q.F); n.tot = r2(q.P + n.fees); n.tot2 = r2(q.P + n.fees2); n.ext = n.fees; n.per = "month";
      } else {
        n.inst = [0, 1, 2, 3].map(i => i < 3 ? r2(Math.ceil(q.P / 4 * 100 - 1e-6) / 100) : 0); n.inst[3] = r2(q.P - 3 * n.inst[0]);
        n.due = [0, 14, 28, 42]; n.per = "fortnight";
        if(q.type === "late"){
          const j = q.miss, L = q.L, cp = Math.floor(LATECAP * q.P * 100 + 1e-6) / 100;
          n.f1 = Math.min(LATE1, cp); n.f2 = L >= 7 ? Math.max(0, Math.min(LATE2, r2(cp - n.f1))) : 0; n.fee = r2(n.f1 + n.f2); n.capped = n.fee < (L >= 7 ? LATE1 + LATE2 : LATE1) - 1e-9; n.capV = cp;
          n.paidT = n.due[j] + L; n.j = j;
          n.sch.main = n.due.map((t, i) => i === j ? entry(n.paidT, [{ v:n.inst[i], k:"pay" }, { v:n.fee, k:"late" }], { late:true, i }) : entry(t, [{ v:n.inst[i], k:"pay" }], { i }));
          n.sch.main.sort((a, b) => a.t - b.t);
          n.tot = r2(q.P + n.fee); n.ext = n.fee;
        } else {
          n.sch.main = n.due.map((t, i) => entry(t, [{ v:n.inst[i], k:"pay" }], { i }));
          n.tot = q.P; n.ext = 0;
        }
      }
    }
    else if(q.mode === "C"){
      if(q.type === "lease"){
        n.count = Math.round(q.T * 52 / 12); n.tot = r2(n.count * q.X); n.ext = r2(n.tot - q.P); n.capV = r2(q.P + q.P * LEASE_MON * q.T);
        n.sch.main = []; for(let k = 0; k < n.count; k++) n.sch.main.push(entry(7 * k, [{ v:q.X, k:"pay" }]));
        n.sch.save = savePlan(q.X, q.X, "week", q.P); n.per = "week";
      } else {
        const A = q.A;
        n.est = r2(SACC_EST * A); n.mf = r2(SACC_MON * A); n.mfT = r2(q.m * n.mf); n.fees = r2(n.est + n.mfT); n.TR = r2(A + n.fees);
        n.count = q.freq === "month" ? q.m : Math.floor(daysTo(addMonths(q.m)) / 14);
        n.R = r2(n.TR / n.count); n.last = r2(n.TR - (n.count - 1) * n.R); n.per = q.freq;
        const pp = A / n.count, fp = n.fees / n.count;
        n.sch.main = []; for(let k = 1; k <= n.count; k++){ const v = k === n.count ? n.last : n.R; n.sch.main.push(entry(tOf(q.freq, k), [{ v:pp, k:"pay" }, { v:v - pp, k:"fee" }])); }
        n.tot = n.TR; n.ext = n.fees; n.yrs = q.m / 12; n.pAll = n.fees / A; n.flat = n.pAll / n.yrs;
        n.avg = A * (n.count + 1) / (2 * n.count); n.real = n.fees / (n.avg * n.yrs);
        n.sch.owe = owePlan(A, n.sch.main);
      }
    }
    else if(q.mode === "D"){
      n.opts = buildOptions(q); n.opts.forEach(o => { n.sch[o.key] = o.sch; });
      const u = roundTo(q.P * .1, q.P * .1 >= 50 ? 10 : 5);
      n.u = u; n.chips = ["$0", `under ${M(u)}`, `${M(u)}–${M(3 * u)}`, `over ${M(3 * u)}`];
      n.opts.forEach(o => { o.chip = o.ext < .005 ? 0 : o.ext < u ? 1 : o.ext <= 3 * u ? 2 : 3; });
      const mn = Math.min(...n.opts.map(o => o.tot)), mx = Math.max(...n.opts.map(o => o.tot));
      n.least = n.opts.filter(o => near(o.tot, mn)); n.most = n.opts.filter(o => near(o.tot, mx));
      const LC = { save:"saving up", layby:"lay-by", bnpl:"pay in 4", terms:"on terms", loan:"a small loan", nils:"a No Interest Loan" };
      n.opts.forEach(o => { o.lc = LC[o.key]; });
    }
    q.n = n;
    return q;
  }
  /* the ways to pay for one thing, side by side */
  function buildOptions(q){
    const P = q.P, R = q.R, out = [];
    const sumT = sch => r2(sch.reduce((s, e) => s + sumParts(e), 0));
    const add = o => { o.tot = sumT(o.sch); o.ext = r2(o.tot - P); o.end = o.sch[o.sch.length - 1].t; out.push(o); };
    /* save up first: R every fortnight from today until it adds to the price */
    { const sch = savePlan(R, R, "fortnight", P); add({ key:"save", name:"Save up first", who:"Saving", col:"var(--o-save)", sch, get:sch[sch.length - 1].t, fort:R,
      terms:`Put aside <b>${M(R)}</b> a fortnight, buy it when there's enough`, note:"No fees, no interest: it just takes longer." }); }
    if(q.type === "want"){
      const dep = roundTo(P * .1, 5), rest = r2(P - dep), each = r2(rest / 6), sch = [entry(0, [{ v:dep, k:"pay" }, { v:LAYBY_FEE, k:"est" }])];
      for(let k = 1; k <= 6; k++) sch.push(entry(14 * k, [{ v:k === 6 ? r2(rest - 5 * each) : each, k:"pay" }]));
      add({ key:"layby", name:"Lay-by", who:BIZ.store.n, col:"var(--o-layby)", sch, get:84, fort:each,
        terms:`<b>${M(dep)}</b> deposit + ${M(LAYBY_FEE)} fee, then 6 fortnightly payments of <b>${Mx(each)}</b>`, note:"No interest. The store keeps it until the last payment." });
    }
    { const inst = r2(Math.ceil(P / 4 * 100 - 1e-6) / 100), sch = [0, 1, 2, 3].map(i => entry(14 * i, [{ v:i < 3 ? inst : r2(P - 3 * inst), k:"pay" }]));
      add({ key:"bnpl", name:"Pay in 4", who:BIZ.quokka.n, col:"var(--o-bnpl)", sch, get:0, fort:inst,
        terms:`4 payments of <b>${Mx(inst)}</b>, today and every 2 weeks`, note:"If every payment is on time. A late payment costs a fee." }); }
    { const dep = roundTo(P * .1, 10), B = r2(P - dep), Rm = r2(Math.ceil(B * (1 + TERMS_RATE) / 12 * 100 - 1e-6) / 100), sch = [entry(0, [{ v:dep, k:"dep" }])];
      for(let k = 1; k <= 12; k++) sch.push(entry(tOf("month", k), [{ v:B / 12, k:"pay" }, { v:Rm - B / 12, k:"fee" }]));
      add({ key:"terms", name:"On terms", who:BIZ.store.n, col:"var(--o-terms)", sch, get:0, fort:r2(Rm * 12 / 26),
        terms:`<b>${M(dep)}</b> deposit, then 12 monthly payments of <b>${Mx(Rm)}</b> (19.9% a year flat)`, note:"Interest on the amount borrowed." }); }
    if(P <= 2000){
      const count = Math.floor(daysTo(addMonths(6)) / 14), TR = r2(P * (1 + SACC_EST + SACC_MON * 6)), Rf = r2(TR / count), sch = [];
      for(let k = 1; k <= count; k++){ const v = k === count ? r2(TR - (count - 1) * Rf) : Rf; sch.push(entry(14 * k, [{ v:P / count, k:"pay" }, { v:v - P / count, k:"fee" }])); }
      add({ key:"loan", name:"Small loan", who:BIZ.gecko.n, col:"var(--o-loan)", sch, get:0, fort:Rf,
        terms:`Borrow <b>${M(P)}</b> for 6 months: 20% fee + 4% a month, ${count} fortnightly payments of <b>${Mx(Rf)}</b>`, note:"The most the law allows for a loan of $2,000 or less." });
    }
    if(q.type === "ess" && P <= 2000){
      const Rf = r2(Math.ceil(P / 26 * 100 - 1e-6) / 100), sch = [];
      for(let k = 1; k <= 26; k++) sch.push(entry(14 * k, [{ v:k === 26 ? r2(P - 25 * Rf) : Rf, k:"pay" }]));
      add({ key:"nils", name:"No Interest Loan", who:"Good Shepherd (NILS)", col:"var(--o-nils)", sch, get:0, fort:Rf,
        terms:`Borrow <b>${M(P)}</b>, repay <b>${Mx(Rf)}</b> a fortnight for a year`, note:"For essentials, for people on lower incomes. No interest, no fees." });
    }
    return out;
  }

  /* =====================================================================
     THE PAPER'S OWN HELPERS
     ===================================================================== */
  const MINUS = "−", X = "×", DV = "÷";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const fc = v => Math.abs(v * 100 - Math.round(v * 100)) > 1e-6;     /* has a part of a cent */
  const eqn = s => `<span class="eqn">${s}</span>`;
  const eq = (...p) => eqn(p.join(" = "));
  const eqm = (lhs, v) => eqn(`${lhs} ${fc(v) ? "≈" : "="} ${Mx(r2(v))}`);       /* money: ≈ when it rounds to the cent */
  const pc1 = v => (+v.toFixed(1)).toLocaleString("en-AU") + "%";                /* a percentage number (14.6) */
  const eqp = (lhs, v) => eqn(`${lhs} ${Math.abs(v * 10 - Math.round(v * 10)) > 1e-6 ? "≈" : "="} ${pc1(v)}`);
  const ansM = v => Mx(r2(v)) + (fc(v) ? ' <small class="nc">to the nearest cent</small>' : "");
  const yrsN = y => String(+y.toFixed(2));
  const sd = t => { if(t <= 0) return "Today"; const d = dayAt(t); return `${d.getDate()} ${MON[d.getMonth()]}`; };
  const longT = t => { const d = dayAt(t); return `${WD[d.getDay()]} ${d.getDate()} ${MONL[d.getMonth()]} ${d.getFullYear()}`; };
  const endOf = sch => sch[sch.length - 1].t;
  const cumOf = sch => { let c = 0; return sch.map(e => (c = r2(c + sumParts(e)))); };

  /* ---------- people: no one twice on a paper ---------- */
  function person(used){ if(!used.names || !used.names.length) used.names = shuffle(NAMES); return used.names.pop(); }
  const fresh = (used, key) => { if(used.has(key)) return false; used.add(key); return true; };

  /* ---------- parts of a question (the same shapes as the other money creators) ---------- */
  const P$ = (lab, ask, v, why, o) => Object.assign({ lab, ask, ansLab:"", pre:"$", ans:ansM(v), why, val:r2(v), vk:"$", work:1 }, o || {});
  const PN = (lab, ask, v, unit, why, o) => Object.assign({ lab, ask, ansLab:"", unit, ans:`${v}${unit ? " " + unit : ""}`, why, val:v, vk:"n", work:1 }, o || {});
  const PR = (lab, ask, v, why, o) => Object.assign({ lab, ask, ansLab:"", unit:"%", ans:pc1(v), why, val:v, vk:"%", work:1 }, o || {});
  const PT = (lab, ask, ans, why, o) => Object.assign({ lab, ask, ansLab:null, lines:2, ans, why, vk:"t", work:0 }, o || {});
  const labs = "abcdefg";
  function withLabs(parts){ if(parts.length > 1) parts.forEach((p, i) => { p.lab = `(${labs[i]})`; }); else parts[0].lab = ""; return parts; }

  /* =====================================================================
     THE DOCUMENTS: each offer in the teaching tool's key-facts style
     (who offers it, the item, then its terms line by line)
     ===================================================================== */
  const OC = { terms:"#2563eb", alt:"#0f766e", bnpl:"#7c3aed", loan:"#dc2626", lease:"#b45309", save:"#15803d", layby:"#0891b2", nils:"#b45309", law:"#475569", other:"#0f766e" };
  const HID = (key, v) => key ? `<b class="keyFill">${v}</b>` : `<b class="qm">?</b>`;
  function offer(o){
    const rows = (o.rows || []).filter(Boolean);
    return `<div class="offer${o.cls ? " " + o.cls : ""}" style="--oc:${o.col}"><div class="ofWho">${o.who}</div>${o.itm ? `<div class="ofItm">${o.itm}</div>` : ""}${o.body || ""}`
      + (rows.length ? `<table class="ofT">${rows.map(r => `<tr${r[2] ? ` class="${r[2]}"` : ""}><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>` : "")
      + (o.fine ? `<div class="ofFine">${o.fine}</div>` : "") + `</div>`;
  }
  const offers = (...c) => `<div class="offers" style="--on:${c.length}">${c.join("")}</div>`;
  const offersCol = (...c) => `<div class="offers col">${c.join("")}</div>`;

  /* buying on terms: { hideD, hideR, tot, who, noPrice } */
  function oTerms(q, o, key){
    o = o || {}; const per = PER[q.per], n = q.n;
    return offer({ col:o.col || OC.terms, who:o.who || `${BIZ.store.n} · easy terms`, itm:o.itm || cap(q.item), rows:[
      o.noPrice ? null : ["Cash price", M(q.P)],
      ["Deposit", o.hideD ? HID(key, M(q.d)) : M(q.d)],
      [`${q.N} ${per.ly} repayments`, o.hideR ? HID(key, Mx(n.R)) : Mx(n.R)],
      o.tot ? ["Total paid", Mx(n.tot)] : null ], fine:o.fine });
  }
  function oRepay(q, key, o){
    o = o || {}; const per = PER[q.per], n = q.n;
    return offer({ col:OC.terms, who:`${BIZ.store.n} · easy terms`, itm:cap(q.item), rows:[
      o.noPrice ? null : ["Cash price", o.hideP ? HID(key, M(q.P)) : M(q.P)], ["Deposit", M(q.d)], ["Interest", `${pctR(q.rate)} a year, flat`, "f"], ["Term", `${yrsW(n.yrs)}, ${q.N} ${per.ly} repayments`, "w"],
      o.R ? [`Each repayment`, Mx(n.R)] : null ],
      fine:"Flat interest is charged on the amount borrowed (the cash price less the deposit), for the whole term." });
  }
  function oFree(q){
    const n = q.n;
    return offer({ col:OC.terms, who:`${BIZ.store.n} · interest free`, itm:cap(q.item), rows:[
      ["Price", M(q.P)], [`${q.N} monthly payments`, Mx(n.R0)], ["Establishment fee", M(q.est), "f"], ["Account fee", `${Mx(q.mf)} a month`, "f"] ],
      fine:`No interest for ${q.N} months. The account fee is charged every month.` });
  }
  /* pay in 4, with a record of what was paid when (late questions) */
  function oQuokka(q, o){
    o = o || {}; const n = q.n, same = n.inst.every(v => near(v, n.inst[0]));
    let rec = "";
    if(o.rec){
      rec = `<table class="recT"><thead><tr><th>Payment</th><th>Due</th><th>Paid</th></tr></thead><tbody>` + n.inst.map((v, i) =>
        `<tr class="${i === q.miss ? "lt" : ""}"><td>${i + 1}</td><td>${fmtTc(n.due[i])}</td><td>${i === q.miss ? `${q.L} days late` : "on time"}</td></tr>`).join("") + `</tbody></table>`;
    }
    return offer({ col:OC.bnpl, who:`${BIZ.quokka.n} · pay in 4`, itm:cap(q.item), rows:[
      ["Price", Mx(q.P)], o.noInst ? ["4 payments", "a quarter of the price each", "w"] : ["4 payments", same ? Mx(n.inst[0]) + " each" : `${Mx(n.inst[0])}, the last ${Mx(n.inst[3])}`],
      ["Due", "today, then every 2 weeks", "w"], ["Interest", "none", "w"] ],
      fine:`<b class="lf">Late fee: ${M(LATE1)}</b> when a payment is late, and <b class="lf">${M(LATE2)} more</b> if it is still unpaid 7 days later. Late fees on one purchase are never more than 25% of the price.` }) + rec;
  }
  function oLyre(q){
    return offer({ col:OC.bnpl, who:`${BIZ.lyre.n} · account`, itm:cap(q.item), rows:[
      ["Price", M(q.P)], ["Interest", "none", "w"], ["Account fee", `${Mx(q.F)} a month`, "f"] ],
      fine:"The account fee is added each month there is something owing, before that month's payment comes off." });
  }
  function oGecko(q, o, key){
    o = o || {}; const n = q.n;
    return offer({ col:OC.loan, who:`${BIZ.gecko.n} · small loan`, itm:`${o.hideA ? "A loan" : M(q.A)} for ${q.m} months`, rows:[
      ["Establishment fee", "20% of the loan", "fw"], ["Monthly fee", "4% of the loan, each month", "fw"],
      o.reps ? ["Repayments", `${n.count} ${PER[q.freq].ly}, all the same`, "w"] : null,
      o.tot ? ["Total repaid", M(n.TR)] : null ],
      fine:"For a loan of $2,000 or less, the most the law allows." });
  }
  function oWombat(q, o){
    o = o || {}; const n = q.n;
    return offer({ col:OC.lease, who:`${BIZ.wombat.n} · rental`, itm:cap(q.item), rows:[
      ["Rent", `${Mx(q.X)} a week`], ["Term", o.weeks ? `${q.T} months (${n.count} weeks)` : `${q.T} months`, "w"], ["Price to buy it", M(q.P)], ["Yours at the end?", "No", "fw"] ] });
  }
  const oLaw = (title, text) => offer({ col:OC.law, cls:"law", who:`The law · ${title}`, body:`<div class="ofTerms">${text}</div>` });
  /* one way to pay, as on the teaching tool's Compare desk */
  const oOpt = (o, label) => offer({ col:o.colP || OC[o.key] || OC.other, who:`${label ? label + " · " : ""}${o.who}`, itm:o.name, body:`<div class="ofTerms">${o.terms}</div>`, fine:o.note });
  /* the ways to pay as one compact table (choosing questions) */
  function optTable(set){
    const NOTE = { bnpl:"If every payment is on time; a late payment costs a fee.", nils:"For essentials, for people on lower incomes. No interest or fees.", layby:"No interest. The store keeps it until the last payment.", save:"No fees, no interest." };
    return `<table class="optT"><tbody>` + set.map(o => `<tr style="--oc:${OC[o.key] || OC.other}"><th>${o.name}</th><td>${o.terms}${NOTE[o.key] ? `<small>${NOTE[o.key]}</small>` : ""}</td></tr>`).join("") + `</tbody></table>`;
  }

  /* =====================================================================
     THE PAYMENT STAIRCASE, drawn to scale in mm: paid so far against the date
     g = { wmm, hmm, xEnd (days), yMax, yUnit, yLab (label every k units), ticks:[{ t, s, s2 }],
           price:{ v, lab }, series:[{ sch, col, dash, keyOnly, tops:"all"|"ends"|"last"|"first"|"none", name, nameAt:[t, v], end }],
           brace:{ t, a, b, lab, keyOnly }, marks:[{ t, v, lab, keyOnly }] }
     ===================================================================== */
  const NICE = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
  function yScale(top, maxLines){
    const u = NICE.find(s => Math.ceil(top / s) <= (maxLines || 16)) || 1000;
    const lines = Math.ceil(top / u);
    const lab = lines <= 8 ? 1 : lines <= 16 ? 2 : lines <= 32 ? 4 : 5;
    return { yMax:lines * u, yUnit:u, yLab:lab };
  }
  /* ticks at payment days, or at months (with the year under January and under the last one) */
  const payTicks = ts => ts.map(t => ({ t, s:sd(t) }));
  function monthTicks(nM){
    const out = [];
    for(let k = 0; k <= nM; k++){ const d = addMonths(k), t = daysTo(d); out.push({ t, s:k === 0 ? "Today" : MON[d.getMonth()], s2:k > 0 && (d.getMonth() === 0 || k === nM) ? String(d.getFullYear()) : "" }); }
    return out;
  }
  function stairSVG(g, opts, key){
    const W = g.wmm, H = g.hmm, padL = 13.5, padB = g.ticks.some(k => k.s2) ? 10.5 : 7.5, padT = 6.5, padR = 3.5;
    const iw = W - padL - padR, ih = H - padT - padB, X0 = padL, Y0 = padT + ih;
    const xm = t => X0 + Math.max(0, t) / g.xEnd * iw, ym = v => Y0 - v / g.yMax * ih;
    const n2 = v => v.toFixed(2), bw = opts.bw, rows = Math.round(g.yMax / g.yUnit), DASH = ["", "1.8 1", ".6 .9"];
    let s = "";
    const T = (x, y, str, fill, size, weight, anchor, extra) => `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size || 2.5)}" fill="${fill}" font-weight="${weight || 700}" text-anchor="${anchor || "middle"}" dominant-baseline="central"${extra || ""}>${str}</text>`;
    const kf = v => v === 0 ? "0" : v.toLocaleString("en-AU");
    for(let j = 0; j <= rows; j++){ const on = j % g.yLab === 0; s += `<line x1="${n2(X0)}" y1="${n2(ym(j * g.yUnit))}" x2="${n2(X0 + iw)}" y2="${n2(ym(j * g.yUnit))}" stroke="${on ? "#b6c0cc" : "#e2e8f0"}" stroke-width="${on ? .3 : .2}"/>`; }
    g.ticks.forEach(k => { s += `<line x1="${n2(xm(k.t))}" y1="${n2(padT)}" x2="${n2(xm(k.t))}" y2="${n2(Y0)}" stroke="#e2e8f0" stroke-width=".22"/>`; });
    s += `<line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0 + iw + 1.6)}" y2="${n2(Y0)}" stroke="#111827" stroke-width=".5"/><line x1="${n2(X0)}" y1="${n2(Y0)}" x2="${n2(X0)}" y2="${n2(padT - 2.2)}" stroke="#111827" stroke-width=".5"/>`;
    for(let j = 0; j <= rows; j += g.yLab) s += T(X0 - 1.1, ym(j * g.yUnit), kf(j * g.yUnit), "#111827", 2.3, 700, "end");
    const gapMin = Math.min(...g.ticks.slice(1).map((k, j) => xm(k.t) - xm(g.ticks[j].t)), 99), wide = g.ticks.some(k => k.s.length > 3);
    const thin = wide && gapMin < 9.5;
    g.ticks.forEach((k, j) => { s += `<line x1="${n2(xm(k.t))}" y1="${n2(Y0)}" x2="${n2(xm(k.t))}" y2="${n2(Y0 + .9)}" stroke="#111827" stroke-width=".35"/>`;
      if(thin && j % 2) return;
      s += T(xm(k.t), Y0 + 2.6, k.s, "#111827", 2.25, k.t <= 0 ? 900 : 700);
      if(k.s2) s += T(xm(k.t), Y0 + 5.3, k.s2, "#475569", 2.1, 800); });
    s += T(X0 + 1, padT - 3.6, "Paid so far ($)", "#374151", 2.5, 900, "start");
    s += T(X0 + iw, Y0 + (padB - 1.6), "Date", "#374151", 2.4, 900, "end");
    if(g.price){
      const pc = bw ? "#111827" : "#1e3a8a";
      s += `<line x1="${n2(X0)}" y1="${n2(ym(g.price.v))}" x2="${n2(X0 + iw)}" y2="${n2(ym(g.price.v))}" stroke="${pc}" stroke-width=".55" stroke-dasharray="2 1.3"/>`;
      s += T(g.price.left ? X0 + 1.2 : X0 + iw - .6, ym(g.price.v) - 1.9, g.price.lab, pc, 2.45, 900, g.price.left ? "start" : "end", ' paint-order="stroke" stroke="#fff" stroke-width=".9"');
    }
    (g.series || []).forEach((se, si) => {
      if(se.keyOnly && !key) return;
      const col = bw ? "#111827" : se.col, dash = bw ? DASH[si % 3] : (se.dash || "");
      let y = 0, d = `M ${n2(xm(0))} ${n2(ym(0))}`; const tops = [];
      se.sch.forEach(e => { const v = sumParts(e); d += ` L ${n2(xm(e.t))} ${n2(ym(y))} L ${n2(xm(e.t))} ${n2(ym(y + v))}`; y = r2(y + v); tops.push({ t:e.t, y }); });
      const tEnd = se.end != null ? se.end : g.xEnd;
      d += ` L ${n2(xm(Math.min(g.xEnd, Math.max(tEnd, tops[tops.length - 1].t))))} ${n2(ym(y))}`;
      s += `<path d="${d}" fill="none" stroke="${col}" stroke-width=".75" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
      tops.forEach((p, i) => { s += `<circle cx="${n2(xm(p.t))}" cy="${n2(ym(p.y))}" r=".62" fill="${col}"/>`; });
      const show = se.tops || "none";
      tops.forEach((p, i) => {
        const last = i === tops.length - 1;
        if(!(show === "all" || (show === "ends" && (i === 0 || last)) || (show === "last" && last) || (show === "first" && i === 0))) return;
        const nearAxis = xm(p.t) - X0 < 9;
        s += T(xm(p.t) + (nearAxis ? 1.2 : -.9), ym(p.y) - 1.9, M(p.y), col, 2.35, 900, nearAxis ? "start" : "end", ' paint-order="stroke" stroke="#fff" stroke-width=".9"');
      });
      if(se.name){ const [nt, nv] = se.nameAt || [tops[tops.length - 1].t, y]; s += T(xm(nt) + (se.nameDx || 1.2), ym(nv) + (se.nameDy || -1.9), se.name, col, 2.45, 900, se.nameAnchor || "start", ' paint-order="stroke" stroke="#fff" stroke-width=".9"'); }
    });
    (g.vlines || []).forEach(v => { if(v.keyOnly && !key) return; s += `<line x1="${n2(xm(v.t))}" y1="${n2(ym(v.v))}" x2="${n2(xm(v.t))}" y2="${n2(Y0)}" stroke="${bw ? "#111827" : v.col}" stroke-width=".35" stroke-dasharray=".7 .8"/>`; });
    if(g.legend){
      const items = g.legend.filter(l => key || !l.keyOnly);
      items.forEach((l, j) => {
        const y = Y0 - 3.2 - (items.length - 1 - j) * 3.7, x = X0 + iw - 27, col = bw ? "#111827" : l.col, dash = bw ? DASH[(l.i || 0) % 3] : "";
        s += `<rect x="${n2(x - 1.2)}" y="${n2(y - 1.8)}" width="28" height="3.6" fill="#fff" opacity=".85"/><line x1="${n2(x)}" y1="${n2(y)}" x2="${n2(x + 5)}" y2="${n2(y)}" stroke="${col}" stroke-width=".75"${dash ? ` stroke-dasharray="${dash}"` : ""}/>` + T(x + 6.2, y, l.name, col, 2.35, 900, "start");
      });
    }
    (g.marks || []).forEach(m => { if(m.keyOnly && !key) return; s += T(xm(m.t) + (m.dx || 0), ym(m.v) + (m.dy || 0), m.lab, m.col || "#111827", 2.35, 900, m.anchor || "middle", ' paint-order="stroke" stroke="#fff" stroke-width=".9"'); });
    if(g.brace && (key || !g.brace.keyOnly)){
      const b = g.brace, x = xm(b.t) + 1.4, c = "#15803d";
      s += `<line x1="${n2(x)}" y1="${n2(ym(b.a))}" x2="${n2(x)}" y2="${n2(ym(b.b))}" stroke="${c}" stroke-width=".45"/><line x1="${n2(x - .8)}" y1="${n2(ym(b.a))}" x2="${n2(x + .8)}" y2="${n2(ym(b.a))}" stroke="${c}" stroke-width=".45"/><line x1="${n2(x - .8)}" y1="${n2(ym(b.b))}" x2="${n2(x + .8)}" y2="${n2(ym(b.b))}" stroke="${c}" stroke-width=".45"/>`;
      s += T(x - 1.2, (ym(b.a) + ym(b.b)) / 2, b.lab, c, 2.35, 900, "end", ' paint-order="stroke" stroke="#fff" stroke-width=".9"');
    }
    return `<svg class="stair" viewBox="0 0 ${n2(W)} ${n2(H)}" width="${n2(W)}mm" height="${n2(H)}mm" font-family="Inter, Arial, sans-serif">${s}</svg>`;
  }

  /* =====================================================================
     THE NUMBERS: each question is one the tool could draw (a q in the
     tool's own shape, worked out by its prep()), chosen by level
     ===================================================================== */
  const OK_TERMS = [.12, .135, .149, .15, .169, .18, .199, .22];
  const mk = q => prep(q);
  /* buying on terms: { yr1 (a 1-year term), yrs2 (2 or 3 years), N (monthly, that many), type, flatLo } */
  function termsQ(L, used, o){
    o = o || {};
    for(let t = 0; t < 900; t++){
      const it = pick(ITEMS_A); let per, N; const u = Math.random();
      if(L === "sweet" || o.N){ per = "month"; N = o.N || pick([12, 24]); }
      else if(o.yr1){ per = u < .6 ? "month" : u < .85 ? "fortnight" : "week"; N = PER[per].yr; }
      else if(o.yrs2){ if(u < .6){ per = "month"; N = pick([24, 36]); } else if(u < .85){ per = "fortnight"; N = 52; } else { per = "week"; N = 104; } }
      else { if(u < .55){ per = "month"; N = pick([12, 18, 24, 36]); } else if(u < .85){ per = "fortnight"; N = pick([26, 52]); } else { per = "week"; N = pick([52, 104]); } }
      const yrs = N / PER[per].yr, rate = pick(OK_TERMS);
      const P = L === "sweet" ? roundTo(rnd(it.lo, it.hi), 100) - 1 : priceIn(it);
      const d = L === "sweet" ? roundTo(P * pick([.1, .15, .2]), 50) : roundTo(P * pick([.1, .15, .2, .25]), 10);
      if(d < 50) continue;
      const raw = (P - d) * (1 + rate * yrs) / N;
      const R = L === "sweet" ? Math.ceil(raw / 5) * 5 : r2(Math.ceil(raw * 100 - 1e-6) / 100);
      if(L !== "sweet" && !hasC(R) && Math.random() < .75) continue;
      if(R < 15) continue;
      const q = mk({ mode:"A", type:o.type || "cost", P, d, R, N, per, item:it.n, name:"" });
      if(q.n.flat < .08 || q.n.flat > .3) continue;
      if(o.flatLo && q.n.flat < o.flatLo) continue;
      if(!fresh(used, "t" + P + "|" + R)) continue;
      q.name = person(used); return q;
    }
    return Object.assign(mk({ mode:"A", type:o.type || "cost", P:1499, d:150, R:72, N:24, per:"month", item:"fridge", name:"" }), { name:person(used) });
  }
  /* a plan of the store's own for the same item */
  function planQ(P, d, N, per, rate, item, whole){
    const raw = (P - d) * (1 + rate * N / PER[per].yr) / N, R = whole ? Math.ceil(raw / 5) * 5 : r2(Math.ceil(raw * 100 - 1e-6) / 100);
    return mk({ mode:"A", type:"cost", P, d, R, N, per, item, name:"" });
  }
  /* repayments from a flat rate: { yr1, yrs2, whole (whole-dollar repayments) } */
  function repayQ(used, o){
    o = o || {};
    for(let t = 0; t < 1500; t++){
      const it = pick(ITEMS_A), u = Math.random(); let per, N;
      if(o.yr1){ per = "month"; N = 12; }
      else if(u < .6){ per = "month"; N = pick(o.yrs2 ? [24, 36] : [12, 24, 36]); } else { per = "fortnight"; N = pick(o.yrs2 ? [52] : [26, 52]); }
      const d = pick([100, 150, 200, 250, 300, 400, 500]);
      const B = roundTo(rnd(it.lo - d, it.hi - d), 100); if(B < 500) continue;
      const rate = pick(o.yr1 ? [.1, .12, .15, .2, .24] : [.1, .12, .15, .18, .2, .24]), yrs = N / PER[per].yr, TR = r2(B * (1 + rate * yrs));
      if(!exact(TR / N)) continue;
      if(o.whole && Math.abs(TR / N - Math.round(TR / N)) > 1e-9) continue;
      if(!fresh(used, "r" + B + "|" + N)) continue;
      return mk({ mode:"A", type:"repay", P:B + d, d, rate, yrs, per, N, item:it.n, name:person(used) });
    }
    return mk({ mode:"A", type:"repay", P:1300, d:100, rate:.15, yrs:1, per:"month", N:12, item:"TV", name:person(used) });
  }
  function freeQ(used){
    for(let t = 0; t < 400; t++){
      const it = pick(ITEMS_A), N = pick([12, 24, 36]);
      const lo = Math.ceil(it.lo / N / 5), hi = Math.floor(it.hi / N / 5); if(lo > hi) continue;
      const P = N * rnd(lo, hi) * 5;
      if(!fresh(used, "f" + P)) continue;
      return mk({ mode:"A", type:"free", P, N, est:pick([25, 39, 49, 55, 79, 99]), mf:pick([2.95, 3.95, 4.95, 5.95, 6.95, 9.95]), item:it.n, name:person(used) });
    }
    return mk({ mode:"A", type:"free", P:1200, N:24, est:49, mf:4.95, item:"TV", name:person(used) });
  }
  /* pay in 4: { inst (whole each), late:{ miss, L }, cheap } */
  function bnplQ(used, o){
    o = o || {};
    for(let t = 0; t < 300; t++){
      let it, P;
      if(o.cheap){ it = pick(ITEMS_CHEAP); P = rnd(28, 69) + .95; }
      else if(o.whole){ it = pick(ITEMS_B); const inst = o.insts ? pick(o.insts) : rnd(Math.ceil(it.lo / 4 / 5), Math.floor(it.hi / 4 / 5)) * 5; P = 4 * inst; }
      else { it = pick(ITEMS_B); P = priceIn(it) + .95; }
      if(!fresh(used, "b" + P)) continue;
      const q = o.late ? mk({ mode:"B", type:"late", P, miss:o.late.miss, L:o.late.L, item:it.n, name:"" }) : mk({ mode:"B", type:"plan", P, pay:400, item:it.n, name:"" });
      q.name = person(used); return q;
    }
  }
  function acctQ(used){
    for(let t = 0; t < 600; t++){
      const it = pick(ITEMS_ACCT), P = priceIn(it, 50), F = pick([6.95, 7.95, 8.95, 9.95]), R = pick([40, 50, 60, 80]);
      const R2 = pick([R * 2, R * 2.5, R * 3].filter(v => v % 10 === 0 && v <= 250));
      if(!R2 || P / (R - F) > 24 || P / (R - F) < 5 || P / (R2 - F) < 2.5) continue;
      if(!fresh(used, "a" + P + "|" + R)) continue;
      const q = mk({ mode:"B", type:"acct", P, F, R, R2, item:it.n, name:"" });
      if(q.n.K2 < q.n.K && q.n.K === Math.ceil(P / (R - F) - 1e-9)){ q.name = person(used); return q; }
    }
  }
  /* a small loan: { m, freq, exactRep, type } */
  function loanQ(L, used, o){
    o = o || {};
    for(let t = 0; t < 600; t++){
      const A = L === "sweet" ? pick([300, 400, 500, 600, 800, 1000, 1200, 1500, 2000]) : roundTo(rnd(250, 2000), 50);
      const m = o.m || pick(L === "sweet" ? [3, 4, 6] : [3, 4, 6, 9, 12]);
      const freq = o.freq || "month";
      const q = mk({ mode:"C", type:o.type || "cost", A, m, freq, purpose:pick(PURPOSE), name:"" });
      if(o.exactRep && !exact(q.n.TR / q.n.count)) continue;
      if(!fresh(used, "c" + A + "|" + m)) continue;
      q.name = person(used); return q;
    }
    return mk({ mode:"C", type:"cost", A:600, m:6, freq:"month", purpose:"a car repair", name:person(used) });
  }
  /* renting household goods: { T } */
  function leaseQ(L, used, o){
    o = o || {};
    for(let t = 0; t < 600; t++){
      const it = pick(ITEMS_LEASE), P = priceIn(it, 100), T = o.T || pick(L === "sweet" ? [12] : L === "mild" ? [18, 24, 36] : [12, 18, 24, 36]);
      const count = Math.round(T * 52 / 12), capV = r2(P + P * LEASE_MON * T);
      const X = L === "sweet" ? Math.floor(capV / count * (.8 + Math.random() * .18)) : r2(Math.floor(capV / count * (.8 + Math.random() * .18) * 2) / 2);
      if(count * X > capV || count * X < 1.25 * P) continue;
      if(!fresh(used, "w" + P + "|" + X)) continue;
      return mk({ mode:"C", type:"lease", P, T, X, item:it.n, name:person(used) });
    }
  }
  /* the figure on the left, the parts on the right: two columns of parts beside an offer, one beside a graph */
  const side = (fig, text, parts, o) => Object.assign({ full:true, side:true, fig, text, rpc:parts.length >= 3 ? 2 : 1, parts:withLabs(parts) }, o || {});
  const sideG = (fig, text, parts, o) => side(fig, text, parts, Object.assign({ rpc:1 }, o || {}));
  const top = (fig, text, parts, pc, o) => Object.assign({ full:true, side:false, fig, text, pc:pc || 2, parts:withLabs(parts) }, o || {});

  /* =====================================================================
     A  BUYING ON TERMS — the deposit, the repayments, the cost of having it now
     ===================================================================== */
  function qTerms(L, i, o, used){
    if(L === "medium"){
      const q = freeQ(used), n = q.n;
      return side(() => oFree(q), `${BIZ.store.n} advertises ${an(q.item)} <b>interest free</b>:`, [
        P$("", "How much are the fees altogether?", n.fees, eqm(`${M(q.est)} + ${q.N} ${X} ${Mx(q.mf)}`, n.fees)),
        P$("", `How much is paid altogether over the ${q.N} months?`, n.tot, `The ${q.N} payments add up to the price: ${eqm(`${q.N} ${X} ${Mx(n.R0)}`, q.P)}. With the fees: ${eqm(`${M(q.P)} + ${Mx(n.fees)}`, n.tot)}.`),
        PT("", "Does “interest free” mean it costs no more than the price? Explain.", `No. There is no interest, but the fees add ${Mx(n.fees)}: it costs ${Mx(n.tot)}, not ${M(q.P)}.`, "") ]);
    }
    const q = termsQ(L === "spicy" ? "medium" : L, used, L === "spicy" ? { yrs2:true } : {}), n = q.n;
    const text = `${q.name} wants ${an(q.item)}. ${BIZ.store.n} offers easy terms:`, fig = () => oTerms(q);
    const totP = P$("", "How much is paid altogether?", n.tot, `${eqm(`${q.N} ${X} ${Mx(n.R)}`, n.paid)}; ${eqm(`${M(q.d)} + ${Mx(n.paid)}`, n.tot)}.`);
    const extP = P$("", "How much more than the cash price is that?", n.ext, `${eqm(`${Mx(n.tot)} ${MINUS} ${M(q.P)}`, n.ext)}: the cost of having it now.`);
    if(L === "sweet") return side(fig, text, [
      P$("", `How much do the ${q.N} repayments add up to?`, n.paid, eqm(`${q.N} ${X} ${M(n.R)}`, n.paid)),
      P$("", "How much is paid altogether, with the deposit?", n.tot, eqm(`${M(q.d)} + ${M(n.paid)}`, n.tot)), extP ]);
    if(L === "mild"){ const a = n.ext / q.P * 100;
      return side(fig, text, [ totP, extP, PR("", "Write the extra as a percentage of the cash price, to 1 decimal place.", a, eqp(`${Mx(n.ext)} ${DV} ${M(q.P)} ${X} 100`, a)) ]); }
    const k = Math.ceil(n.ext / n.R - 1e-9), x = n.ext / n.R;
    return side(fig, text, [ totP, extP,
      PN("", `About how many of the ${q.N} repayments pay for the extra? (Divide, then round up.)`, k, "repayments",
        `${eqn(`${Mx(n.ext)} ${DV} ${Mx(n.R)} ≈ ${x.toFixed(2)}`)}, so about ${k} of the ${q.N} repayments are the cost of having it now.`) ]);
  }

  /* =====================================================================
     B  READ THE PAYMENT STAIRCASE — each step is a payment; the dashed line is the price
     ===================================================================== */
  const GW = 98, GH = 66;
  const stairFig = g => (op, key) => stairSVG(g, op, key);
  function qStair(L, i, o, used){
    if(L === "sweet"){
      const q = bnplQ(used, { whole:true, insts:[25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80] }), n = q.n, P = q.P, e = n.inst[0];
      const g = Object.assign({ wmm:GW, hmm:GH, xEnd:52, ticks:payTicks([0, 14, 28, 42]), price:{ v:P, lab:`price ${M(P)}`, left:true },
        series:[{ sch:n.sch.main, col:OC.bnpl, tops:"all" }] }, yScale(P * 1.14, 16));
      return sideG(stairFig(g), `${q.name} buys ${an(q.item)} with ${BIZ.quokka.n} (pay in 4). The graph shows the payments: each step is a payment, and the dashed line is the price.`, [
        P$("", "How much is each payment?", e, `The first step: ${M(e)}. (Check: ${eq(`${M(P)} ${DV} 4`, M(e))}.)`, { work:0 }),
        PT("", "On what date is the last payment made?", longT(42), "The fourth step: 6 weeks (42 days) after today.", { lines:1 }),
        P$("", "How much is paid altogether?", P, `The top of the last step: ${eq(`4 ${X} ${M(e)}`, M(P))}.`, { work:0 }),
        PT("", "The staircase finishes on the dashed line. What does that tell you?", "Pay in 4 costs only the price: no interest, and no fees when every payment is on time.", "") ]);
    }
    if(L === "mild"){
      const Lt = rnd(3, 12), q = bnplQ(used, { whole:true, insts:[25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80], late:{ miss:3, L:Lt } }), n = q.n, P = q.P, e = n.inst[0], cum = cumOf(n.sch.main);
      const g = Object.assign({ wmm:GW, hmm:GH, xEnd:42 + Lt + 8, ticks:payTicks([0, 14, 28, 42 + Lt]), price:{ v:P, lab:`price ${M(P)}`, left:true },
        series:[{ sch:n.sch.main, col:OC.bnpl, tops:"all" }] }, yScale(n.tot * 1.12, 16));
      return sideG(stairFig(g), `${q.name} bought ${an(q.item)} with ${BIZ.quokka.n} (pay in 4, every 2 weeks). The last payment was late, and a late fee was added to it. ${BIZ.quokka.n} charges ${M(LATE1)} when a payment is late, and ${M(LATE2)} more if it is still unpaid 7 days later.`, [
        P$("", "How much was each payment that was on time?", e, `The first step: ${M(e)}.`, { work:0 }),
        P$("", "How much was the late fee?", n.fee, `The last step rises ${eq(`${M(cum[3])} ${MINUS} ${M(cum[2])}`, M(cum[3] - cum[2]))}, which is the ${M(e)} payment and the fee: ${eq(`${M(cum[3] - cum[2])} ${MINUS} ${M(e)}`, M(n.fee))}.`),
        PN("", "How many days late was it? (It was due 2 weeks after the third payment.)", Lt, "days", `Due ${longT(42)}, paid ${longT(42 + Lt)}: ${Lt} days late${Lt >= 7 ? ", so still unpaid 7 days later" : ""}.`),
        P$("", "How much was paid altogether?", n.tot, `The top of the last step: ${eq(`${M(P)} + ${M(n.fee)}`, M(n.tot))}.`, { work:0 }) ]);
    }
    if(L === "medium"){
      const q = termsQ("sweet", used, { N:12 }), n = q.n, last = addMonths(12);
      const g = Object.assign({ wmm:GW, hmm:GH, xEnd:daysTo(last) + 16, ticks:monthTicks(12), price:{ v:q.P, lab:`cash price ${M(q.P)}`, left:true },
        series:[{ sch:n.sch.main, col:OC.terms, tops:"ends" }] }, yScale(n.tot * 1.08, 20));
      return sideG(stairFig(g), `${q.name} buys ${an(q.item)} on terms from ${BIZ.store.n}: a deposit today, then monthly repayments, all the same. The graph shows what has been paid so far.`, [
        P$("", "How much is the deposit?", q.d, `The first step, today: ${M(q.d)}.`, { work:0 }),
        P$("", "How much is each monthly repayment?", n.R, `There are 12 steps after the deposit, from ${M(q.d)} up to ${M(n.tot)}: ${eq(`(${M(n.tot)} ${MINUS} ${M(q.d)}) ${DV} 12`, M(n.R))}.`),
        P$("", "How much more than the cash price is paid?", n.ext, `The top of the last step, above the dashed line: ${eq(`${M(n.tot)} ${MINUS} ${M(q.P)}`, M(n.ext))}.`),
        PT("", "In which month is the last repayment made?", `${MONL[last.getMonth()]} ${last.getFullYear()}`, "The 12th repayment: 12 months from today.", { lines:1 }) ]);
    }
    /* spicy: saving up against buying on terms, on one graph */
    for(let t = 0; t < 200; t++){
      const q = termsQ("sweet", used, { N:12 }), n = q.n;
      const Rs = pick([40, 50, 60, 80, 100, 120, 150].filter(r => { const k = Math.ceil(q.P / r - 1e-9); return k >= 6 && k <= 16 && Math.abs(q.P / r - Math.round(q.P / r)) > 1e-9; }));
      if(!Rs) continue;
      const sv = savePlan(Rs, Rs, "fortnight", q.P), k = sv.length, get = endOf(sv), wks = get / 7;
      const g = Object.assign({ wmm:GW, hmm:GH, xEnd:daysTo(addMonths(12)) + 16, ticks:monthTicks(12), price:{ v:q.P, lab:`cash price ${M(q.P)}`, left:true },
        series:[{ sch:n.sch.main, col:OC.terms, tops:"last" }, { sch:sv, col:OC.save, end:get }],
        vlines:[{ t:get, v:q.P, col:OC.save }], marks:[{ t:get, v:0, lab:sd(get), dy:-2.2, col:OC.save, halo:true }],
        legend:[{ name:"On terms", col:OC.terms }, { name:"Saving up first", col:OC.save, i:1 }] }, yScale(n.tot * 1.08, 20));
      return sideG(stairFig(g), `${q.name} wants ${an(q.item)}. It can be bought today on terms (a deposit, then 12 monthly repayments), or ${q.name} can put aside <b>${M(Rs)} a fortnight</b>, starting today, and buy it when there is enough. The graph shows both.`, [
        PN("", "How many fortnightly amounts, including today's, does it take to save the cash price?", k, "amounts", `${eqn(`${M(q.P)} ${DV} ${M(Rs)} ≈ ${(q.P / Rs).toFixed(2)}`)}, so ${k}: the last one tops it up.`),
        P$("", "How much more does buying on terms cost than saving up?", n.ext, `The top of the terms staircase is ${M(n.tot)}; saving up costs only the price: ${eq(`${M(n.tot)} ${MINUS} ${M(q.P)}`, M(n.ext))}.`),
        PN("", "How many weeks sooner does buying on terms give the item?", wks, "weeks", `Saving: the ${k}th amount is ${k - 1} fortnights after today, ${eq(`${k - 1} ${X} 2`, wks)} weeks (${fmtT(get)}). On terms: today.`),
        P$("", "About how much does each week of having it sooner cost?", n.ext / wks, eqm(`${M(n.ext)} ${DV} ${wks}`, n.ext / wks)) ]);
    }
  }

  /* =====================================================================
     C  FLAT INTEREST RATES — simple interest on the amount borrowed, for the whole term
     ===================================================================== */
  const dec = r => String(+r.toFixed(4));
  function qRate(L, i, o, used){
    if(L === "sweet"){
      const q = repayQ(used, { yr1:true, whole:true }), n = q.n, B = n.B;
      return side(() => oRepay(q), `${q.name} buys ${an(q.item)} on terms. The interest is a flat ${pctR(q.rate)} for the year, on the amount borrowed:`, [
        P$("", "How much is borrowed? (The deposit is paid on the day.)", B, eq(`${M(q.P)} ${MINUS} ${M(q.d)}`, M(B)), { work:0 }),
        P$("", "How much is the interest for the year?", n.I, eqm(`${M(B)} ${X} ${dec(q.rate)} ${X} 1`, n.I)),
        P$("", "How much is repaid altogether?", n.TR, eqm(`${M(B)} + ${Mx(n.I)}`, n.TR), { work:0 }),
        P$("", "How much is each of the 12 monthly repayments?", n.R, eqm(`${Mx(n.TR)} ${DV} 12`, n.R)) ]);
    }
    if(L === "mild"){
      const q = termsQ("mild", used, { yr1:true, type:"rate" }), n = q.n, a = n.flat * 100;
      return side(() => oTerms(q), `${q.name} buys ${an(q.item)} on terms over 1 year:`, [
        P$("", "How much is borrowed? (The deposit is paid on the day.)", n.B, eq(`${M(q.P)} ${MINUS} ${M(q.d)}`, M(n.B)), { work:0 }),
        P$("", "How much interest is paid? (Everything paid, less the cash price.)", n.ext, eqm(`${M(q.d)} + ${q.N} ${X} ${Mx(n.R)} ${MINUS} ${M(q.P)}`, n.ext)),
        PR("", "What flat rate of interest is that, on the amount borrowed? Give it to 1 decimal place.", a, eqp(`${Mx(n.ext)} ${DV} ${M(n.B)} ${X} 100`, a)) ]);
    }
    if(L === "medium" && i % 2 === 0){
      const q = termsQ("medium", used, { yrs2:true, type:"rate" }), n = q.n, Y = yrsN(n.yrs), a = n.flat * 100;
      return side(() => oTerms(q), `${q.name} buys ${an(q.item)} on terms over ${yrsW(n.yrs)}:`, [
        P$("", "How much is borrowed?", n.B, eq(`${M(q.P)} ${MINUS} ${M(q.d)}`, M(n.B)), { work:0 }),
        P$("", "How much interest is paid altogether?", n.ext, `${eqm(`${q.N} ${X} ${Mx(n.R)}`, n.paid)}; ${eqm(`${M(q.d)} + ${Mx(n.paid)} ${MINUS} ${M(q.P)}`, n.ext)}.`),
        PR("", `What flat rate a year is that? (The interest is for ${yrsW(n.yrs)}.) Give it to 1 decimal place.`, a, eqp(`${Mx(n.ext)} ${DV} ${M(n.B)} ${DV} ${Y} ${X} 100`, a)) ]);
    }
    if(L === "medium"){
      const q = repayQ(used, { yrs2:true }), n = q.n, B = n.B, Y = yrsN(n.yrs);
      return side(() => oRepay(q), `${q.name} buys ${an(q.item)} on terms:`, [
        P$("", "How much is borrowed?", B, eq(`${M(q.P)} ${MINUS} ${M(q.d)}`, M(B)), { work:0 }),
        P$("", `How much is the interest for the ${yrsW(n.yrs)}? (I = Prn)`, n.I, eqm(`${M(B)} ${X} ${dec(q.rate)} ${X} ${Y}`, n.I)),
        P$("", `How much is each of the ${q.N} ${PER[q.per].ly} repayments?`, n.R, eqm(`(${M(B)} + ${Mx(n.I)}) ${DV} ${q.N}`, n.R)) ]);
    }
    /* spicy: the rate on what is really owed */
    const q = termsQ("medium", used, { yrs2:true, type:"rate", flatLo:.1 }), n = q.n, Y = yrsN(n.yrs), a = n.flat * 100, av = r2(n.avg), real = n.ext / (av * n.yrs) * 100;
    return side(() => oTerms(q), `${q.name} buys ${an(q.item)} on terms over ${yrsW(n.yrs)}. Each repayment pays back part of the ${M(n.B)} borrowed, so on average only about <b>${Mx(av)}</b> is owed.`, [
      PR("", "What flat rate a year is charged on the amount borrowed? Give it to 1 decimal place.", a, `Interest: ${eqm(`${M(q.d)} + ${q.N} ${X} ${Mx(n.R)} ${MINUS} ${M(q.P)}`, n.ext)}. ${eqp(`${Mx(n.ext)} ${DV} ${M(n.B)} ${DV} ${Y} ${X} 100`, a)}.`),
      PR("", `What rate a year is the interest on what is really owed (about ${Mx(av)})? Give it to 1 decimal place.`, real, eqp(`${Mx(n.ext)} ${DV} ${Mx(av)} ${DV} ${Y} ${X} 100`, real)),
      PT("", "Why does a flat rate make borrowing sound cheaper than it is?", `The interest is worked out on all ${M(n.B)} for the whole term, but only about half of it is owed on average, so the rate on what is owed is about double: ${pc1(real)}, not ${pc1(a)}.`, "") ]);
  }

  /* =====================================================================
     D  BUY NOW, PAY LATER — pay in 4, late fees and the 25% cap, an account with a monthly fee
     ===================================================================== */
  function qBnpl(L, i, o, used){
    if(L === "sweet"){
      const q = bnplQ(used, { whole:true, insts:[20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90] }), n = q.n, e = n.inst[0];
      return side(() => oQuokka(q, { noInst:true }), `${q.name} buys ${an(q.item)} for <b>${M(q.P)}</b> with ${BIZ.quokka.n}:`, [
        P$("", "How much is each payment?", e, eq(`${M(q.P)} ${DV} 4`, M(e)), { work:0 }),
        PT("", "Write the date of each payment.", `${fmtT(0)}, ${fmtT(14)}, ${fmtT(28)} and ${fmtT(42)}`, "Today, then every 2 weeks (14 days).", { lines:1 }),
        P$("", "How much is paid altogether if every payment is on time?", q.P, eq(`4 ${X} ${M(e)}`, M(q.P)), { work:0 }),
        P$("", "One payment is paid 3 days late. How much is paid altogether then?", q.P + LATE1, `Paid within 7 days, so the late fee is ${M(LATE1)}: ${eq(`${M(q.P)} + ${M(LATE1)}`, M(q.P + LATE1))}.`) ]);
    }
    if(L === "mild" && i % 2 === 0){
      const Lt = pick([3, 4, 5, 6, 8, 9, 10, 11, 12]), q = bnplQ(used, { late:{ miss:rnd(1, 3), L:Lt } }), n = q.n, other = Lt >= 7 ? 2 : 10, ofee = other >= 7 ? LATE1 + LATE2 : LATE1;
      return side(() => oQuokka(q, { rec:true }), `${q.name} bought ${an(q.item)} for <b>${Mx(q.P)}</b> with ${BIZ.quokka.n}. Payment ${q.miss + 1} was paid ${Lt} days late:`, [
        P$("", "How much is the late fee?", n.fee, Lt >= 7 ? `Still unpaid 7 days later: ${eq(`${M(LATE1)} + ${M(LATE2)}`, M(LATE1 + LATE2))}.` : `Paid within 7 days: ${M(LATE1)}.`, { work:0 }),
        P$("", "How much is paid altogether?", n.tot, eqm(`${Mx(q.P)} + ${M(n.fee)}`, n.tot)),
        P$("", `What would the late fee have been if it had been paid ${other} days late?`, ofee, other >= 7 ? `Still unpaid 7 days later: ${eq(`${M(LATE1)} + ${M(LATE2)}`, M(ofee))}.` : `Paid within 7 days: ${M(LATE1)}.`, { work:0 }) ]);
    }
    if(L === "mild"){
      const Lt = rnd(7, 12), q = bnplQ(used, { cheap:true, late:{ miss:rnd(1, 3), L:Lt } }), n = q.n, q25 = .25 * q.P;
      return side(() => oQuokka(q, { rec:true }), `${q.name} bought ${an(q.item)} for <b>${Mx(q.P)}</b> with ${BIZ.quokka.n}. Payment ${q.miss + 1} was paid ${Lt} days late:`, [
        P$("", "Without the 25% rule, what would the late fee be?", LATE1 + LATE2, `Still unpaid 7 days later: ${eq(`${M(LATE1)} + ${M(LATE2)}`, M(LATE1 + LATE2))}.`, { work:0 }),
        P$("", "What is 25% of the price?", q25, eqn(`0.25 ${X} ${Mx(q.P)} = ${M4(q25)}`), { ans:M4(q25) }),
        P$("", "So how much is the late fee?", n.fee, `Never more than 25% of the price, so ${M4(q25)} is rounded DOWN to the cent: ${Mx(n.fee)}.`, { work:0, ans:Mx(n.fee) }),
        P$("", "How much is paid altogether?", n.tot, eqm(`${Mx(q.P)} + ${Mx(n.fee)}`, n.tot)) ]);
    }
    const q = acctQ(used), n = q.n, off = r2(q.R - q.F), x = q.P / off;
    if(L === "medium") return side(() => oLyre(q), `${q.name} buys ${an(q.item)} on a ${BIZ.lyre.n} account and pays <b>${M(q.R)} a month</b>:`, [
      P$("", `How much of each ${M(q.R)} payment pays off the ${theItem(q.item)}?`, off, eqm(`${M(q.R)} ${MINUS} ${Mx(q.F)}`, off), { work:0 }),
      PN("", "How many monthly payments does it take to pay it off?", n.K, "payments", `${eqn(`${M(q.P)} ${DV} ${Mx(off)} ≈ ${x.toFixed(2)}`)}, so ${n.K} payments (the last one smaller).`),
      P$("", "How much is paid in account fees altogether?", n.fees, eqm(`${n.K} ${X} ${Mx(q.F)}`, n.fees)),
      P$("", "How much is paid altogether?", n.tot, eqm(`${M(q.P)} + ${Mx(n.fees)}`, n.tot), { work:0 }) ]);
    return side(() => oLyre(q), `${q.name} buys ${an(q.item)} on a ${BIZ.lyre.n} account. ${q.name} could pay <b>${M(q.R)} a month</b>, or <b>${M(q.R2)} a month</b>.`, [
      P$("", `How much is paid in account fees at ${M(q.R)} a month?`, n.fees, `${eqm(`${M(q.R)} ${MINUS} ${Mx(q.F)}`, off)} a month pays it off: ${eqn(`${M(q.P)} ${DV} ${Mx(off)} ≈ ${x.toFixed(2)}`)}, so ${n.K} months; ${eqm(`${n.K} ${X} ${Mx(q.F)}`, n.fees)}.`),
      P$("", `How much is paid in account fees at ${M(q.R2)} a month?`, n.fees2, `${eqm(`${M(q.R2)} ${MINUS} ${Mx(q.F)}`, r2(q.R2 - q.F))} a month: ${eqn(`${M(q.P)} ${DV} ${Mx(r2(q.R2 - q.F))} ≈ ${(q.P / r2(q.R2 - q.F)).toFixed(2)}`)}, so ${n.K2} months; ${eqm(`${n.K2} ${X} ${Mx(q.F)}`, n.fees2)}.`),
      P$("", `How much less in fees is that?`, n.fees - n.fees2, eqm(`${Mx(n.fees)} ${MINUS} ${Mx(n.fees2)}`, n.fees - n.fees2), { work:0 }),
      PT("", `What else is different about paying ${M(q.R2)} a month?`, `It is paid off in ${n.K2} months instead of ${n.K}, but each payment is bigger: ${M(q.R2)} instead of ${M(q.R)}.`, "", { lines:1 }) ]);
  }

  /* =====================================================================
     E  SMALL LOANS — 20% to set it up and 4% a month, at most (loans of $2,000 or less)
     ===================================================================== */
  function qLoan(L, i, o, used){
    if(L === "sweet"){
      const q = loanQ("sweet", used), n = q.n;
      return side(() => oGecko(q), `${q.name} borrows <b>${M(q.A)}</b> from ${BIZ.gecko.n} for ${q.purpose}, over ${q.m} months:`, [
        P$("", "How much is the establishment fee?", n.est, eq(`0.2 ${X} ${M(q.A)}`, M(n.est)), { work:0 }),
        P$("", "How much is the fee each month?", n.mf, eq(`0.04 ${X} ${M(q.A)}`, M(n.mf)), { work:0 }),
        P$("", `How much are the monthly fees over the ${q.m} months?`, n.mfT, eq(`${q.m} ${X} ${M(n.mf)}`, M(n.mfT)), { work:0 }),
        P$("", "How much is repaid altogether?", n.TR, eq(`${M(q.A)} + ${M(n.est)} + ${M(n.mfT)}`, M(n.TR))) ]);
    }
    if(L === "mild"){
      const q = loanQ("mild", used, { freq:"month", exactRep:true }), n = q.n, a = n.pAll * 100;
      return side(() => oGecko(q), `${q.name} borrows <b>${M(q.A)}</b> from ${BIZ.gecko.n} for ${q.purpose}, repaid in ${q.m} monthly repayments, all the same:`, [
        P$("", "How much is repaid altogether?", n.TR, eqm(`${M(q.A)} + 0.2 ${X} ${M(q.A)} + ${q.m} ${X} 0.04 ${X} ${M(q.A)}`, n.TR)),
        P$("", "How much is each monthly repayment?", n.R, eqm(`${M(n.TR)} ${DV} ${q.m}`, n.R)),
        PR("", "What percentage of the amount borrowed are the fees?", a, eqp(`${M(n.fees)} ${DV} ${M(q.A)} ${X} 100`, a)) ]);
    }
    if(L === "medium"){
      const q = loanQ("medium", used, { type:"rate" }), n = q.n, a = n.flat * 100, pA = n.pAll * 100;
      return side(() => oGecko(q), `${q.name} borrows <b>${M(q.A)}</b> from ${BIZ.gecko.n} for ${q.purpose}, over ${q.m} months:`, [
        P$("", "How much are the fees altogether?", n.fees, eqm(`0.2 ${X} ${M(q.A)} + ${q.m} ${X} 0.04 ${X} ${M(q.A)}`, n.fees)),
        PR("", `What percentage of the loan is that, for the ${q.m} months?`, pA, eqp(`${M(n.fees)} ${DV} ${M(q.A)} ${X} 100`, pA), { work:0 }),
        PR("", "The fees are like simple interest. What is that as a rate a year? Give it to 1 decimal place.", a, eqp(`${pc1(pA)} ${X} 12 ${DV} ${q.m}`, a)) ]);
    }
    /* spicy: a quote checked against the law */
    for(let t = 0; t < 200; t++){
      const A = roundTo(rnd(300, 2000), 50), m = pick([3, 4, 6, 9, 12]), legal = Math.random() < .5;
      let a, b;
      if(legal){ a = pick([.1, .15, .2]); b = pick([.03, .035, .04]); }
      else if(Math.random() < .5){ a = pick([.22, .25, .3]); b = pick([.03, .035, .04]); }
      else { a = pick([.15, .2]); b = pick([.045, .05, .06]); }
      if(!fresh(used, "lq" + A)) continue;
      const E = r2(a * A), F = r2(b * A), q = mk({ mode:"C", type:"cost", A, m, freq:"month", purpose:pick(PURPOSE), name:person(used) }), n = q.n;
      const badE = E > n.est + 1e-9, badF = F > n.mf + 1e-9;
      const quote = offer({ col:"#9333ea", who:"Bandicoot Loans · quote", itm:`${M(A)} for ${m} months`, rows:[["Establishment fee", M(E), "f"], ["Monthly fee", `${Mx(F)} a month`, "f"]] });
      const law = oLaw("small loans", "For a loan of $2,000 or less, for 16 days to 1 year, a lender can charge at most <b>20%</b> of the loan to set it up, and <b>4%</b> of the loan each month.");
      const verdict = legal ? `Yes: ${M(E)} is not more than ${M(n.est)}, and ${Mx(F)} is not more than ${M(n.mf)}.` : `No: ${badE && badF ? `both fees are over the limits (${M(E)} > ${M(n.est)} and ${Mx(F)} > ${M(n.mf)})` : badE ? `the establishment fee is over the limit: ${M(E)} > ${M(n.est)}` : `the monthly fee is over the limit: ${Mx(F)} > ${M(n.mf)}`}.`;
      return side(() => offersCol(quote, law), `${q.name} needs <b>${M(A)}</b> for ${q.purpose}. Bandicoot Loans gives a quote:`, [
        P$("", "What is the most the law allows for the establishment fee?", n.est, eq(`0.2 ${X} ${M(A)}`, M(n.est)), { work:0 }),
        P$("", "What is the most the law allows for the fee each month?", n.mf, eq(`0.04 ${X} ${M(A)}`, M(n.mf)), { work:0 }),
        PT("", "Is the quote within the law? Give a reason.", verdict, "", { lines:2 }),
        P$("", `What is the most the law allows this loan to cost altogether, including the ${M(A)}?`, n.TR, eq(`${M(A)} + ${M(n.est)} + ${m} ${X} ${M(n.mf)}`, M(n.TR))) ]);
    }
  }

  /* =====================================================================
     F  RENTING HOUSEHOLD GOODS — a consumer lease: weekly rent, never yours, capped by law
     ===================================================================== */
  function qRent(L, i, o, used){
    if(L === "sweet"){
      const q = leaseQ("sweet", used), n = q.n;
      return side(() => oWombat(q), `${q.name} rents ${an(q.item)} from ${BIZ.wombat.n}:`, [
        PN("", "How many weeks are there in 12 months?", 52, "weeks", "12 months is a year: 52 weeks.", { work:0 }),
        P$("", "How much is paid in rent altogether?", n.tot, eqm(`52 ${X} ${Mx(q.X)}`, n.tot)),
        P$("", "How much more than the price to buy it is that?", n.ext, `${eqm(`${Mx(n.tot)} ${MINUS} ${M(q.P)}`, n.ext)}, and it still isn't ${q.name}'s at the end.`) ]);
    }
    if(L === "mild"){
      const q = leaseQ("mild", used), n = q.n, a = n.ext / q.P * 100;
      return side(() => oWombat(q), `${q.name} rents ${an(q.item)} from ${BIZ.wombat.n}:`, [
        PN("", `How many weekly payments are there in ${q.T} months?`, n.count, "payments", `${eq(`${q.T} ${X} 52 ${DV} 12`, n.count)} (a month is a bit more than 4 weeks).`),
        P$("", "How much is paid in rent altogether?", n.tot, eqm(`${n.count} ${X} ${Mx(q.X)}`, n.tot)),
        PR("", "How much more than the price to buy it is that, as a percentage of the price? Give it to 1 decimal place.", a, `${eqm(`${Mx(n.tot)} ${MINUS} ${M(q.P)}`, n.ext)}; ${eqp(`${Mx(n.ext)} ${DV} ${M(q.P)} ${X} 100`, a)}.`) ]);
    }
    if(L === "medium"){
      const q = leaseQ("medium", used), n = q.n, under = r2(n.capV - n.tot);
      const law = oLaw("renting household goods", "All the rent together can be at most the price to buy it, plus <b>4%</b> of that price for each month (up to 48 months).");
      return side(() => offersCol(oWombat(q), law), `${q.name} rents ${an(q.item)} from ${BIZ.wombat.n}:`, [
        P$("", `What is the most the law allows the rent to add up to over the ${q.T} months?`, n.capV, eqm(`${M(q.P)} + 0.04 ${X} ${M(q.P)} ${X} ${q.T}`, n.capV)),
        P$("", `How much is paid in rent over the ${q.T} months (${n.count} weeks)?`, n.tot, eqm(`${n.count} ${X} ${Mx(q.X)}`, n.tot)),
        PT("", "Is the rental within the law? By how much?", `Yes: ${Mx(n.tot)} is ${Mx(under)} under the ${Mx(n.capV)} limit.`, eqm(`${Mx(n.capV)} ${MINUS} ${Mx(n.tot)}`, under), { lines:1 }) ]);
    }
    const q = leaseQ("mild", used), n = q.n, k = Math.ceil(q.P / q.X - 1e-9), t = 7 * (k - 1);
    return side(() => oWombat(q, { weeks:true }), `${q.name} could rent ${an(q.item)} from ${BIZ.wombat.n}, or put aside the same <b>${Mx(q.X)} a week</b>, starting today, and buy it when there is enough.`, [
      P$("", `How much is paid in rent over the ${n.count} weeks?`, n.tot, eqm(`${n.count} ${X} ${Mx(q.X)}`, n.tot)),
      PN("", "Saving instead: how many weekly amounts, including today's, does it take to have the price?", k, "amounts", `${eqn(`${M(q.P)} ${DV} ${Mx(q.X)} ≈ ${(q.P / q.X).toFixed(2)}`)}, so ${k}: the last one tops it up.`),
      PT("", "On what date is there enough to buy it?", longT(t), `${k - 1} weeks after today.`, { lines:1 }),
      P$("", `How much more does renting for all ${n.count} weeks cost than saving up and buying it?`, n.ext, `${eqm(`${Mx(n.tot)} ${MINUS} ${M(q.P)}`, n.ext)}, and the rented one is never ${q.name}'s.`) ]);
  }

  /* =====================================================================
     G  SAVING UP INSTEAD — no fees and no interest, but it takes time
     ===================================================================== */
  function qSave(L, i, o, used){
    if(L === "sweet"){
      for(let t = 0; t < 300; t++){
        const it = pick(ITEMS_B.concat(ITEMS_WANT)), P = priceIn(it), Rs = pick([20, 25, 30, 40, 50, 60, 80, 100]), k = Math.ceil(P / Rs - 1e-9);
        if(k < 4 || k > 12 || !fresh(used, "s" + P)) continue;
        const name = person(used), left = k * Rs - P;
        return { full:true, pc:3, text:`${name} wants ${an(it.n)} that costs <b>${M(P)}</b>, and puts aside <b>${M(Rs)} a fortnight</b>, starting today.`, parts:withLabs([
          PN("", "How many fortnightly amounts, including today's, does it take?", k, "amounts", `${eqn(`${M(P)} ${DV} ${M(Rs)} ≈ ${(P / Rs).toFixed(2)}`)}, so ${k}: the last one tops it up.`),
          PT("", "On what date is there enough?", longT(14 * (k - 1)), `${k - 1} fortnights after today.`, { lines:1 }),
          P$("", "How much is left over after buying it?", left, `${eq(`${k} ${X} ${M(Rs)}`, M(k * Rs))}; ${eq(`${M(k * Rs)} ${MINUS} ${M(P)}`, M(left))}.`) ]) };
      }
    }
    if(L === "mild" || L === "medium"){
      const q = termsQ(L, used), n = q.n, per = PER[q.per], sv = n.sch.save, k = sv.length - 1, t = endOf(sv), need = q.P - q.d, x = need / n.R;
      const kP = PN("", `How many ${per.pl} of saving does it take to have the cash price?`, k, per.pl, `Still needed after today: ${eq(`${M(q.P)} ${MINUS} ${M(q.d)}`, M(need))}. ${eqn(`${M(need)} ${DV} ${Mx(n.R)} ≈ ${x.toFixed(2)}`)}, so ${k} ${per.pl}.`);
      const text = `${q.name} could buy ${an(q.item)} on terms. Instead, ${q.name} puts aside the ${M(q.d)} deposit today, then the same ${Mx(n.R)} every ${per.w}, and buys it when there is enough.`;
      if(L === "mild") return side(() => oTerms(q), text, [ kP,
        PT("", "On what date is there enough?", longT(t), `${k} ${per.pl} after today.`, { lines:1 }),
        P$("", "How much less does saving up cost than buying on terms?", n.ext, `On terms: ${eqm(`${M(q.d)} + ${q.N} ${X} ${Mx(n.R)}`, n.tot)}. Saving up: ${M(q.P)}. ${eqm(`${Mx(n.tot)} ${MINUS} ${M(q.P)}`, n.ext)}.`) ]);
      return side(() => oTerms(q), text, [
        P$("", "How much more does buying on terms cost?", n.ext, eqm(`${M(q.d)} + ${q.N} ${X} ${Mx(n.R)} ${MINUS} ${M(q.P)}`, n.ext)), kP,
        P$("", `About how much does buying on terms cost for each ${per.w} sooner?`, n.ext / k, eqm(`${Mx(n.ext)} ${DV} ${k}`, n.ext / k)) ]);
    }
    /* spicy: a goal by a date, against buying on terms today */
    const q = termsQ("mild", used, { N:12 }), n = q.n, H = roundTo(q.P * pick([.15, .2, .25, .3]), 10), k = pick([8, 10, 12, 13, 15, 16]), need = q.P - H, each = Math.ceil(need / k - 1e-9);
    return side(() => oTerms(q), `${q.name} wants ${an(q.item)} and already has <b>${M(H)}</b> saved. ${q.name} will put aside the same amount every fortnight, starting in 2 weeks, to buy it on <b>${longT(14 * k)}</b> (${k} fortnights from today). Or it can be bought today on terms:`, [
      P$("", "How much more is needed to buy it?", need, eq(`${M(q.P)} ${MINUS} ${M(H)}`, M(need)), { work:0 }),
      P$("", "How much must be put aside each fortnight, to the next whole dollar?", each, `${eqn(`${M(need)} ${DV} ${k} ≈ ${(need / k).toFixed(2)}`)}, so ${M(each)} (rounding down would fall short).`, { ans:M(each) }),
      P$("", "How much more would buying on terms cost?", n.ext, eqm(`${M(q.d)} + 12 ${X} ${Mx(n.R)} ${MINUS} ${M(q.P)}`, n.ext)),
      PT("", "Which would you choose, and why?", `Either, with a reason: saving costs ${Mx(n.ext)} less but waits until ${fmtT(14 * k)}; on terms it is ${q.name}'s today, for ${Mx(n.ext)} more.`, "") ]);
  }

  /* =====================================================================
     H  COMPARE AND CHOOSE — the better deal, and the way that suits a person
     ===================================================================== */
  const M4 = v => "$" + v.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");      /* a quarter of a price, to the hundredth of a cent */
  const PAYW = { save:"by saving up first", layby:"on lay-by", bnpl:"with pay in 4", terms:"on terms", loan:"with the small loan", nils:"with the No Interest Loan" };
  const optTerms = (q, key, name) => ({ key, name, who:BIZ.store.n, sch:q.n.sch.main, tot:q.n.tot, ext:q.n.ext, note:"Interest on the amount borrowed.",
    terms:`<b>${M(q.d)}</b> deposit, then ${q.N} ${PER[q.per].ly} payments of <b>${Mx(q.n.R)}</b>` });
  function twoPlans(L, used){
    for(let t = 0; t < 900; t++){
      const it = pick(ITEMS_A), whole = L === "sweet", P = whole ? roundTo(rnd(it.lo, it.hi), 100) - 1 : priceIn(it);
      const dA = roundTo(P * pick([.2, .25]), 50), dB = Math.max(50, roundTo(P * .05, 50));
      const NA = whole ? 12 : pick([12, 18]), perB = L === "spicy" ? "fortnight" : "month", NB = perB === "fortnight" ? pick([52, 78]) : pick([24, 36]);
      const qA = planQ(P, dA, NA, "month", pick([.15, .169, .18, .199, .22]), it.n, whole), qB = planQ(P, dB, NB, perB, pick([.099, .12, .135, .149, .15]), it.n, whole);
      const diff = r2(Math.abs(qA.n.tot - qB.n.tot));
      if(diff < 20 || qA.n.R <= qB.n.R || !fresh(used, "cp" + P)) continue;
      return { qA, qB, P, it, diff };
    }
  }
  function qCompare(L, i, o, used){
    if(L === "sweet" || (L === "mild" && i % 2 === 1)){
      const { qA, qB, P, it, diff } = twoPlans(L, used), name = person(used);
      const oA = optTerms(qA, "terms", "Plan A"), oB = optTerms(qB, "alt", "Plan B"), cheap = qA.n.tot < qB.n.tot ? oA : oB;
      const tot = (q, o2) => eqm(`${M(q.d)} + ${q.N} ${X} ${Mx(q.n.R)}`, o2.tot);
      return top(() => offers(oOpt(oA), oOpt(oB)), `${BIZ.store.n} offers ${name} two plans for ${an(it.n)} with a cash price of <b>${M(P)}</b>:`, [
        P$("", "How much is paid altogether on Plan A?", oA.tot, tot(qA, oA)),
        P$("", "How much is paid altogether on Plan B?", oB.tot, tot(qB, oB)),
        PT("", "Which plan costs less altogether, and how much less?", `${cheap.name}, by ${Mx(diff)}`, eqm(`${Mx(Math.max(oA.tot, oB.tot))} ${MINUS} ${Mx(Math.min(oA.tot, oB.tot))}`, diff), { lines:1 }),
        PT("", "Which plan has the smaller payments? Is it the cheaper plan?", cheap === oA ? `Plan B has smaller payments (${Mx(qB.n.R)}), but there are more of them: Plan A costs less.` : `Plan B has smaller payments (${Mx(qB.n.R)}) and costs less: its rate is lower.`, "", { lines:1 }) ], 2);
    }
    if(L === "mild"){
      for(let t = 0; t < 300; t++){
        const it = pick(ITEMS_ACCT), P = 4 * rnd(Math.ceil(it.lo / 4), Math.floor(it.hi / 4));
        if(!fresh(used, "cb" + P)) continue;
        const qB = mk({ mode:"B", type:"plan", P, pay:400, item:it.n, name:"" }), qT = planQ(P, roundTo(P * .1, 10), 12, "month", TERMS_RATE, it.n, false), name = person(used);
        const oB = { key:"bnpl", name:"Pay in 4", who:BIZ.quokka.n, note:"If every payment is on time.", terms:`4 payments of <b>${Mx(qB.n.inst[0])}</b>, today and every 2 weeks` };
        const oT = optTerms(qT, "terms", "On terms"), diff = r2(qT.n.tot - P);
        return top(() => offers(oOpt(oB), oOpt(oT)), `${name} wants ${an(it.n)} priced <b>${M(P)}</b>. Two ways to pay, both starting today:`, [
          P$("", "How much is paid altogether with pay in 4, if every payment is on time?", P, eq(`4 ${X} ${Mx(qB.n.inst[0])}`, M(P)), { work:0 }),
          P$("", "How much is paid altogether on terms?", qT.n.tot, eqm(`${M(qT.d)} + 12 ${X} ${Mx(qT.n.R)}`, qT.n.tot)),
          PT("", "Which costs less, and how much less?", `Pay in 4, by ${Mx(diff)}`, eqm(`${Mx(qT.n.tot)} ${MINUS} ${M(P)}`, diff), { lines:1 }),
          PT("", "What could make pay in 4 cost more?", `A late payment: a ${M(LATE1)} fee, and ${M(LATE2)} more if still unpaid a week later. Its payments are also much bigger (${Mx(qB.n.inst[0])} a fortnight).`, "", { lines:1 }) ], 2);
      }
    }
    if(L === "medium"){
      for(let t = 0; t < 500; t++){
        const type = Math.random() < .5 ? "ess" : "want", it = pick(type === "ess" ? ITEMS_ESS : ITEMS_WANT), P = priceIn(it, 50);
        const R = pick([80, 100, 120, 150].filter(r => P / r <= 14 && P / r >= 4)) || 100;
        const all = buildOptions({ mode:"D", type, P, R }), terms = all.find(x => x.key === "terms");
        const set = shuffle([terms, ...shuffle(all.filter(x => x !== terms)).slice(0, 2)]);
        const tots = set.map(x => x.tot), mn = Math.min(...tots), mx = Math.max(...tots);
        if(set.filter(x => near(x.tot, mn)).length > 1 || set.filter(x => near(x.tot, mx)).length > 1) continue;
        if(!fresh(used, "c3" + P + set.map(x => x.key).join())) continue;
        const name = person(used), least = set.find(x => near(x.tot, mn)), most = set.find(x => near(x.tot, mx)), diff = r2(mx - mn);
        const how = totWork;
        return top(() => offers(...set.map(x => oOpt(x))), `${it.why} It costs <b>${M(P)}</b>. Three ways for ${name} to pay:`, [
          ...set.map(x => P$("", `How much is paid altogether ${PAYW[x.key]}?`, x.tot, how(x))),
          PT("", "Which costs the least? How much more does the most expensive cost than it?", `${least.name}; ${most.name} costs ${Mx(diff)} more`, eqm(`${Mx(mx)} ${MINUS} ${Mx(mn)}`, diff), { lines:1 }) ], 2);
      }
    }
    return qJudge(L, i, o, used);
  }
  /* the total of one way to pay, written as a sum: the deposit (and any fee) first, then the runs of equal payments */
  function totWork(x){
    const v = x.sch.map(e => r2(sumParts(e))), parts = [];
    let i0 = 0;
    if(x.key === "layby"){ parts.push(...x.sch[0].parts.map(p => Mx(p.v))); i0 = 1; }
    else if(x.key === "terms"){ parts.push(Mx(v[0])); i0 = 1; }
    while(i0 < v.length){
      let j = i0; while(j < v.length && near(v[j], v[i0])) j++;
      parts.push(j - i0 > 1 ? `${j - i0} ${X} ${Mx(v[i0])}` : Mx(v[i0])); i0 = j;
    }
    return eqm(parts.join(" + "), x.tot);
  }
  /* choosing for a person with conditions: an essential needed now, a want that can wait, a want this week */
  function qJudge(L, i, o, used){
    const SC = ["E", "W", "N", "T"];
    if(!used.jd || !used.jd.length) used.jd = shuffle(SC);
    const scn = used.jd.pop();
    for(let t = 0; t < 600; t++){
      const type = scn === "E" ? "ess" : "want", it = pick(type === "ess" ? ITEMS_ESS.filter(x => !x.svc) : ITEMS_WANT), P = priceIn(it, 50);
      const base = buildOptions({ mode:"D", type, P, R:100 }), bf = k => base.find(x => x.key === k);
      const inst = bf("bnpl").fort, tf = bf("terms").fort;
      let R;
      if(scn === "E") R = pick([60, 80, 100, 120].filter(r => r < inst - 10 && r >= bf("nils").fort + 5));
      else if(scn === "W") R = pick([60, 80, 100, 120, 150].filter(r => r < inst - 10 && P / r <= 16));
      else if(scn === "N") R = Math.ceil(inst / 10) * 10 + pick([0, 10, 20]);
      else { const lo = Math.ceil(tf / 10), hi = Math.floor((inst - 10) / 10); if(lo > hi) continue; R = rnd(lo, hi) * 10; }
      if(!R || !fresh(used, "j" + scn + P)) continue;
      const all = buildOptions({ mode:"D", type, P, R }), by = k => all.find(x => x.key === k);
      const save = by("save"), bnpl = by("bnpl"), terms = by("terms"), loan = by("loan"), nils = by("nils"), lay = by("layby");
      if(!loan || (scn === "E" && !nils) || (scn !== "E" && !lay)) continue;
      const name = person(used), wait = `${durW(save.get)} (until ${fmtT(save.get)})`, Rm = sumParts(terms.sch[1]), layEach = sumParts(lay ? lay.sch[1] : terms.sch[1]);
      const tooMuch = `each payment is ${Mx(bnpl.fort)}, more than the ${M(R)} a fortnight ${name} can pay`;
      let lead, set, best, outs;
      if(scn === "E"){
        lead = `${it.why} ${name} needs one this week, is on a low income, and can pay at most <b>${M(R)} a fortnight</b>.`;
        set = [nils, bnpl, save, loan]; best = nils;
        outs = [["Pay in 4", tooMuch], ["Save up first", `saving takes ${wait}, and it is needed this week`], ["Small loan", `it costs ${Mx(loan.ext)} extra, and the No Interest Loan is today too, for nothing extra`]];
      } else if(scn === "W"){
        lead = `${it.why} ${name} is happy to wait, wants to pay as little as possible, and can put aside <b>${M(R)} a fortnight</b>.`;
        set = [save, lay, bnpl, terms]; best = save;
        outs = [["Lay-by", `the ${M(LAYBY_FEE)} fee makes it ${M(lay.tot)}, more than saving up`], ["Pay in 4", tooMuch], ["On terms", `it costs ${Mx(terms.ext)} extra, and there's no need to have it now`]];
      } else if(scn === "N"){
        lead = `${it.why} ${name} wants it this week and can pay up to <b>${M(R)} a fortnight</b>.`;
        set = [bnpl, lay, terms, save]; best = bnpl;
        outs = [["Lay-by", `the store keeps it for 12 weeks, and the ${M(LAYBY_FEE)} fee costs extra`], ["On terms", `it costs ${Mx(terms.ext)} extra, and pay in 4's payments fit the budget`], ["Save up first", `saving takes ${wait}, and it's wanted this week`]];
      } else {
        lead = `${it.why} ${name} wants it this week and can pay at most <b>${M(R)} a fortnight</b>.`;
        set = [terms, bnpl, loan, lay]; best = terms;
        outs = [["Pay in 4", tooMuch], ["Small loan", `it costs ${Mx(loan.ext)} extra, much more than buying on terms`], ["Lay-by", `the store keeps it for 12 weeks, and it's wanted this week`]];
      }
      const order = shuffle(set);
      return top(() => optTable(order), `${lead} It costs <b>${M(P)}</b>. Four ways to pay:`, [
        PT("", `Cross out each way that does not suit ${name}, and give the reason.`, outs.map(([a, b]) => `<b>${a}</b>: ${b}.`).join("<br>"), "", { lines:3 }),
        PT("", `Which way suits ${name} best?`, best.name, scn === "T" ? `It is ${name}'s today, and about ${Mx(best.fort)} a fortnight (${Mx(Rm)} a month) fits the budget.` : "", { lines:1 }),
        P$("", "How much more than the price does that way cost?", best.ext, best.key === "terms" ? eqm(`${Mx(sumParts(best.sch[0]))} + 12 ${X} ${Mx(Rm)} ${MINUS} ${M(P)}`, best.ext) : `Nothing extra: ${best.key === "save" ? "no fees and no interest" : best.key === "nils" ? "no interest and no fees" : "no interest, and no fees when every payment is on time"}.`) ], 1);
    }
  }

  /* =====================================================================
     I  DRAW THE STAIRCASE — on a grid with the dates and the price line given
     ===================================================================== */
  const DW = 104, DH = 72;
  function qDraw(L, i, o, used){
    const drawP = (what) => PT("", `Draw the staircase of ${what} on the grid. Put a dot at the top of each step.`, "See the staircase on the graph.", "", { lines:0 });
    if(L === "sweet" || L === "mild"){
      const Lt = L === "mild" ? rnd(3, 12) : 0;
      let q = null, e = 0, u = 0;
      for(const [e0, u0] of shuffle([[20, 10], [30, 10], [40, 10], [60, 20], [80, 20], [50, 25], [75, 25], [100, 25]])){
        q = bnplQ(used, { whole:true, insts:[e0], late:L === "mild" ? { miss:3, L:Lt } : null }); if(q){ e = e0; u = u0; break; } }
      const n = q.n, P = q.P;
      const rows = Math.ceil(n.tot * 1.1 / u), sc = { yMax:rows * u, yUnit:u, yLab:rows <= 12 ? 2 : 4 };
      const ticks = L === "mild" ? [0, 7, 14, 21, 28, 35, 42, 49, 56].map(t => ({ t, s:sd(t) })) : payTicks([0, 14, 28, 42]);
      const g = Object.assign({ wmm:DW, hmm:DH, xEnd:L === "mild" ? 60 : 50, ticks, price:{ v:P, lab:`price ${M(P)}`, left:true },
        series:[{ sch:n.sch.main, col:OC.bnpl, tops:"all", keyOnly:true }] }, sc);
      if(L === "sweet") return sideG(stairFig(g), `${q.name} buys ${an(q.item)} for <b>${M(P)}</b> with ${BIZ.quokka.n}: 4 payments of <b>${M(e)}</b>, today and every 2 weeks.`, [
        drawP("payments"),
        P$("", "How much is paid altogether? (The top of the last step.)", P, eq(`4 ${X} ${M(e)}`, M(P)), { work:0 }),
        PT("", "Where does the staircase finish, compared with the dashed price line?", "On it: pay in 4, on time, costs exactly the price.", "", { lines:1 }) ]);
      return sideG(stairFig(g), `${q.name} buys ${an(q.item)} for <b>${M(P)}</b> with ${BIZ.quokka.n}: 4 payments of <b>${M(e)}</b>, due today and every 2 weeks. The last payment was paid <b>${Lt} days late</b>, with its late fee (${M(LATE1)}, and ${M(LATE2)} more if still unpaid 7 days later).`, [
        drawP("payments"),
        P$("", "How much was the late fee?", n.fee, Lt >= 7 ? `Still unpaid 7 days later: ${eq(`${M(LATE1)} + ${M(LATE2)}`, M(n.fee))}.` : `Paid within 7 days: ${M(LATE1)}.`, { work:0 }),
        P$("", "How much was paid altogether?", n.tot, eq(`${M(P)} + ${M(n.fee)}`, M(n.tot)), { work:0 }),
        PT("", "Why does the staircase finish above the price line?", `The late fee: it finishes ${M(n.fee)} above the price.`, "", { lines:1 }) ]);
    }
    if(L === "medium"){
      for(let t = 0; t < 600; t++){
        const it = pick(ITEMS_A), P = roundTo(rnd(600, 1300), 100) - 1, d = pick([100, 150, 200, 250]), rate = pick(OK_TERMS);
        const R = Math.ceil((P - d) * (1 + rate * .5) / 6 / 50) * 50, tot = d + 6 * R, ext = tot - P;
        if(ext < 20 || ext > 260 || !fresh(used, "dr" + P + "|" + d)) continue;
        const q = mk({ mode:"A", type:"cost", P, d, R, N:6, per:"month", item:it.n, name:person(used) }), n = q.n;
        const rows = Math.ceil(tot * 1.08 / 50), g = { wmm:DW, hmm:DH, xEnd:daysTo(addMonths(6)) + 14, ticks:monthTicks(6), yMax:rows * 50, yUnit:50, yLab:4,
          price:{ v:P, lab:`cash price ${M(P)}`, left:true }, series:[{ sch:n.sch.main, col:OC.terms, tops:"all", keyOnly:true }], brace:{ t:endOf(n.sch.main), a:P, b:tot, lab:`extra ${M(ext)}`, keyOnly:true } };
        const k = n.sch.main.findIndex((e, j) => j > 0 && d + j * R > P + 1e-9);
        return sideG(stairFig(g), `${q.name} buys ${an(q.item)} (cash price <b>${M(P)}</b>) on terms: a <b>${M(d)}</b> deposit today, then 6 monthly repayments of <b>${M(R)}</b>.`, [
          drawP("payments"),
          P$("", "How much is paid altogether?", tot, eq(`${M(d)} + 6 ${X} ${M(R)}`, M(tot)), { work:0 }),
          P$("", "Mark the extra on your graph. How much is it?", ext, eq(`${M(tot)} ${MINUS} ${M(P)}`, M(ext)), { work:0 }),
          PT("", "Which repayment takes the staircase above the price line?", `Repayment ${k} (${fmtT(n.sch.main[k].t)}).`, `After ${k} repayments: ${eq(`${M(d)} + ${k} ${X} ${M(R)}`, M(d + k * R))}, more than ${M(P)}.`, { lines:1 }) ]);
      }
    }
    /* spicy: saving up against lay-by, both drawn */
    for(let t = 0; t < 900; t++){
      const it = pick(ITEMS_WANT.concat(ITEMS_B)), P = roundTo(rnd(300, 900), 10), dep = roundTo(P * .1, 5);
      if((P - dep) % 6 || !fresh(used, "dl" + P)) continue;
      const each = (P - dep) / 6, Rs = pick([20, 25, 30, 40, 50, 60].filter(r => { const k = Math.ceil(P / r - 1e-9); return k >= 8 && k <= 14; }));
      if(!Rs) continue;
      const sv = savePlan(Rs, Rs, "fortnight", P), get = endOf(sv), k = sv.length;
      const lay = [entry(0, [{ v:dep, k:"pay" }, { v:LAYBY_FEE, k:"est" }])]; for(let j = 1; j <= 6; j++) lay.push(entry(14 * j, [{ v:each, k:"pay" }]));
      const xEnd = Math.max(84, get) + 12, ticks = []; for(let tt = 0; tt <= xEnd - 6; tt += 14) ticks.push({ t:tt, s:sd(tt) });
      const g = Object.assign({ wmm:DW, hmm:DH, xEnd, ticks, price:{ v:P, lab:`price ${M(P)}`, left:true },
        series:[{ sch:lay, col:OC.layby, keyOnly:true, end:84 }, { sch:sv, col:OC.save, keyOnly:true, end:get }],
        legend:[{ name:"Lay-by", col:OC.layby, keyOnly:true }, { name:"Saving up", col:OC.save, i:1, keyOnly:true }] }, yScale(P * 1.12, 20));
      const name = person(used), first = get > 84 ? "Lay-by" : "Saving up";
      return sideG(stairFig(g), `${name} wants ${an(it.n)} that costs <b>${M(P)}</b>. <b>Lay-by:</b> a ${M(dep)} deposit and a ${M(LAYBY_FEE)} fee today, then 6 fortnightly payments of ${M(each)}; the store keeps it until the last payment. <b>Saving up:</b> ${M(Rs)} a fortnight, starting today, buying it when there is enough.`, [
        PT("", "Draw both staircases on the grid, in two colours (or one solid, one dashed).", "See the staircases on the graph.", "", { lines:0 }),
        PT("", `Which way gives ${name} the ${theItem(it.n)} first? On what date?`, `${first}: ${first === "Lay-by" ? fmtT(84) : fmtT(get)}`, `Lay-by: the last payment, 12 weeks from today (${fmtT(84)}). Saving: the ${k}th amount, ${eq(`${k - 1} ${X} 2`, 2 * (k - 1))} weeks from today (${fmtT(get)}).`, { lines:1 }),
        P$("", "How much more does lay-by cost?", LAYBY_FEE, `Lay-by: ${eq(`${M(dep)} + ${M(LAYBY_FEE)} + 6 ${X} ${M(each)}`, M(P + LAYBY_FEE))}. Saving: ${M(P)}. The difference is the fee: ${eq(`${M(P + LAYBY_FEE)} ${MINUS} ${M(P)}`, M(LAYBY_FEE))}.`, { work:0 }),
        PT("", "Give one reason to choose each way.", `Lay-by: ${first === "Lay-by" ? "it is theirs sooner, and " : ""}the store holds it at today's price. Saving up: it costs ${M(LAYBY_FEE)} less${first === "Saving up" ? " and is theirs sooner" : ""}, with smaller amounts each fortnight.`, "", { lines:2 }) ]);
    }
  }

  /* =====================================================================
     J  WORK BACKWARDS — from what was paid, to the repayment, the deposit, the price, the loan
     ===================================================================== */
  function qBack(L, i, o, used){
    if(L === "sweet" || (L === "mild" && i % 2 === 0)){
      const q = termsQ(L, used), n = q.n, per = PER[q.per];
      return side((op, key) => oTerms(q, { hideR:true, tot:true }, key), `${q.name} paid <b>${Mx(n.tot)}</b> altogether for ${an(q.item)} on terms: a ${M(q.d)} deposit, then ${q.N} ${per.ly} repayments, all the same.`, [
        P$("", "How much did the repayments add up to?", n.paid, eqm(`${Mx(n.tot)} ${MINUS} ${M(q.d)}`, n.paid), { work:0 }),
        P$("", "How much was each repayment?", n.R, eqm(`${Mx(n.paid)} ${DV} ${q.N}`, n.R)) ]);
    }
    if(L === "mild"){
      const q = termsQ("mild", used), n = q.n, per = PER[q.per];
      return side((op, key) => oTerms(q, { hideD:true, tot:true }, key), `${q.name} paid <b>${Mx(n.tot)}</b> altogether for ${an(q.item)} on terms: a deposit, then ${q.N} ${per.ly} repayments of ${Mx(n.R)}.`, [
        P$("", "How much did the repayments add up to?", n.paid, eqm(`${q.N} ${X} ${Mx(n.R)}`, n.paid)),
        P$("", "How much was the deposit?", q.d, eqm(`${Mx(n.tot)} ${MINUS} ${Mx(n.paid)}`, q.d), { work:0 }) ]);
    }
    if(L === "medium"){
      const q = repayQ(used, { yrs2:Math.random() < .5 }), n = q.n, B = n.B, Y = yrsN(n.yrs), k = +(1 + q.rate * n.yrs).toFixed(4);
      return side((op, key) => oRepay(q, key, { hideP:true, R:true }), `${BIZ.store.n} advertises ${an(q.item)}, but the cash price isn't on the ad. ${q.name} works it out:`, [
        P$("", `How much do the ${q.N} repayments add up to?`, n.TR, eqm(`${q.N} ${X} ${Mx(n.R)}`, n.TR)),
        P$("", "How much was borrowed? (The repayments are the amount borrowed plus the interest on it.)", B, `For each $1 borrowed, ${eqn(`1 + ${dec(q.rate)} ${X} ${Y} = ${k}`)} is repaid: ${eqm(`${Mx(n.TR)} ${DV} ${k}`, B)}.`),
        P$("", "What is the cash price?", q.P, eq(`${M(B)} + ${M(q.d)}`, M(q.P)), { work:0 }) ]);
    }
    if(i % 2 === 0){
      const q = loanQ("spicy", used, { freq:"month" }), n = q.n, k = r2(1 + SACC_EST + SACC_MON * q.m);
      return side((op, key) => oGecko(q, { hideA:true, tot:true }, key), `${q.name} repaid <b>${M(n.TR)}</b> altogether on a ${BIZ.gecko.n} loan over ${q.m} months: the amount borrowed, a 20% establishment fee and 4% a month.`, [
        P$("", "For each $1 borrowed, how much is repaid?", k, eq(`$1 + $0.20 + ${q.m} ${X} $0.04`, `$${k.toFixed(2)}`), { work:0, ans:`$${k.toFixed(2)}` }),
        P$("", "How much was borrowed?", q.A, eqm(`${M(n.TR)} ${DV} ${k.toFixed(2)}`, q.A)),
        PT("", `Why is taking ${Math.round((k - 1) * 100)}% off ${M(n.TR)} the wrong way to find it?`, `The fees are a percentage of the amount BORROWED, not of the total: ${Math.round((k - 1) * 100)}% of ${M(n.TR)} is more than the fees, so it gives too little.`, "", { lines:2 }) ]);
    }
    const q = repayQ(used, { yrs2:true }), n = q.n, B = n.B, Y = yrsN(n.yrs), rn = +(q.rate * n.yrs).toFixed(4);
    return { full:true, side:false, pc:2, text:`${q.name} bought ${an(q.item)} on terms over ${yrsW(n.yrs)}, at a flat ${pctR(q.rate)} a year on the amount borrowed. The interest came to <b>${Mx(n.I)}</b>, and the deposit was <b>${M(q.d)}</b>.`, parts:withLabs([
      P$("", "How much was borrowed?", B, `The interest is ${eqn(`${dec(q.rate)} ${X} ${Y} = ${rn}`)} of the amount borrowed: ${eqm(`${Mx(n.I)} ${DV} ${rn}`, B)}.`),
      P$("", "What was the cash price?", q.P, eq(`${M(B)} + ${M(q.d)}`, M(q.P)), { work:0 }),
      P$("", `How much was each of the ${q.N} ${PER[q.per].ly} repayments?`, n.R, eqm(`(${M(B)} + ${Mx(n.I)}) ${DV} ${q.N}`, n.R)) ]) };
  }

  /* =====================================================================
     K  SPOT THE MISTAKE
     ===================================================================== */
  const MKINDS = [["deposit", 0], ["free", 0], ["once", 1], ["month4", 1], ["late7", 1], ["cap", 2], ["price", 2], ["years", 2], ["real", 3], ["backPct", 3], ["leaseWeek", 3]];
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  function qMistake(L, i, o, used){
    const lvi = LVI[L], pool = MKINDS.filter(m => m[1] <= lvi).map(m => m[0]), fr2 = MKINDS.filter(m => m[1] === lvi).map(m => m[0]);
    if(!used.mk || !used.mk.length) used.mk = shuffle(pool);
    let k = i % 2 === 0 && fr2.length ? pick(fr2) : used.mk.pop();
    if(used.has("mk:" + k)){ const alt = shuffle(fr2.concat(pool)).find(x => !used.has("mk:" + x)); if(alt) k = alt; }
    used.add("mk:" + k);
    let intro, work, quote, fix, right;
    if(k === "deposit"){
      const q = termsQ("sweet", used), n = q.n, N = q.name;
      intro = `${N} bought ${an(q.item)} (cash price ${M(q.P)}) on terms: a ${M(q.d)} deposit, then ${q.N} monthly repayments of ${M(n.R)}. ${N} worked out the total paid:`;
      work = `${q.N} ${X} ${M(n.R)} = ${M(n.paid)}`;
      fix = "The deposit is paid too: the total is the deposit plus all the repayments.";
      right = P$("", "Find the correct total paid.", n.tot, eq(`${M(q.d)} + ${M(n.paid)}`, M(n.tot)));
    } else if(k === "free"){
      const q = freeQ(used), n = q.n, N = q.name;
      intro = `${BIZ.store.n} sells ${an(q.item)} for ${M(q.P)}, interest free over ${q.N} months, with a ${M(q.est)} establishment fee and a ${Mx(q.mf)} account fee each month. ${N} said:`;
      quote = `“It's interest free, so I'll pay ${M(q.P)} altogether.”`;
      fix = "No interest is not the same as no cost: the fees are paid as well.";
      right = P$("", "Find the correct total paid.", n.tot, eqm(`${M(q.P)} + ${M(q.est)} + ${q.N} ${X} ${Mx(q.mf)}`, n.tot));
    } else if(k === "once"){
      const q = loanQ("mild", used, { m:pick([3, 4, 6, 9, 12]) }), n = q.n, N = q.name, w = r2(1.24 * q.A);
      intro = `${N} borrowed ${M(q.A)} from ${BIZ.gecko.n} over ${q.m} months (a 20% establishment fee and 4% a month) and worked out the total to repay:`;
      work = `20% + 4% = 24%<br>1.24 ${X} ${M(q.A)} = ${Mx(w)}`;
      fix = `The 4% is charged every month: ${q.m} ${X} 4% = ${q.m * 4}%, not 4% once.`;
      right = P$("", "Find the correct total to repay.", n.TR, eq(`${M(q.A)} + ${M(n.est)} + ${q.m} ${X} ${M(n.mf)}`, M(n.TR)));
    } else if(k === "month4"){
      const q = leaseQ("mild", used), n = q.n, N = q.name, w4 = 4 * q.T;
      intro = `${N} rents ${an(q.item)} for ${Mx(q.X)} a week for ${q.T} months and worked out the total rent:`;
      work = `${q.T} ${X} 4 = ${w4} weeks<br>${w4} ${X} ${Mx(q.X)} = ${Mx(r2(w4 * q.X))}`;
      fix = `A month is a bit more than 4 weeks: a year is 52 weeks, so ${q.T} months is ${q.T} ${X} 52 ${DV} 12 = ${n.count} weeks.`;
      right = P$("", "Find the correct total rent.", n.tot, eqm(`${n.count} ${X} ${Mx(q.X)}`, n.tot));
    } else if(k === "late7"){
      const Lt = rnd(3, 6), q = bnplQ(used, { late:{ miss:rnd(1, 3), L:Lt } }), n = q.n, N = q.name;
      intro = `${N} bought ${an(q.item)} for ${Mx(q.P)} with ${BIZ.quokka.n} and paid one payment ${Lt} days late (late fee ${M(LATE1)}, then ${M(LATE2)} more if still unpaid 7 days later). ${N} worked out the total:`;
      work = `${M(LATE1)} + ${M(LATE2)} = ${M(LATE1 + LATE2)}<br>${Mx(q.P)} + ${M(LATE1 + LATE2)} = ${Mx(r2(q.P + LATE1 + LATE2))}`;
      fix = `The extra ${M(LATE2)} is only added if it is still unpaid 7 days later. It was paid after ${Lt} days, so the fee is ${M(LATE1)}.`;
      right = P$("", "Find the correct total.", n.tot, eqm(`${Mx(q.P)} + ${M(LATE1)}`, n.tot));
    } else if(k === "cap"){
      const Lt = rnd(7, 12), q = bnplQ(used, { cheap:true, late:{ miss:rnd(1, 3), L:Lt } }), n = q.n, N = q.name;
      intro = `${N} bought ${an(q.item)} for ${Mx(q.P)} with ${BIZ.quokka.n} and paid one payment ${Lt} days late. ${N} worked out the late fee:`;
      work = `${M(LATE1)} + ${M(LATE2)} = ${M(LATE1 + LATE2)}`;
      fix = `Late fees are never more than 25% of the price, and 25% of ${Mx(q.P)} is less than ${M(LATE1 + LATE2)}.`;
      right = P$("", "Find the correct late fee.", n.fee, `${eqn(`0.25 ${X} ${Mx(q.P)} = ${M4(.25 * q.P)}`)}, rounded DOWN to the cent so it is not more than 25%: ${Mx(n.fee)}.`, { ans:Mx(n.fee) });
    } else if(k === "price"){
      const q = termsQ("medium", used, { yr1:true, type:"rate" }), n = q.n, N = q.name, a = n.flat * 100, w = n.ext / q.P * 100;
      intro = `${N} bought ${an(q.item)} (cash price ${M(q.P)}) on terms over 1 year: a ${M(q.d)} deposit, then ${q.N} ${PER[q.per].ly} repayments of ${Mx(n.R)}. ${N} worked out the flat rate of interest:`;
      work = `${Mx(n.tot)} ${MINUS} ${M(q.P)} = ${Mx(n.ext)}<br>${Mx(n.ext)} ${DV} ${M(q.P)} ${X} 100 ≈ ${pc1(w)}`;
      fix = `The interest is on the amount borrowed, the cash price less the deposit: ${M(n.B)}, not ${M(q.P)}.`;
      right = PR("", "Find the correct flat rate, to 1 decimal place.", a, eqp(`${Mx(n.ext)} ${DV} ${M(n.B)} ${X} 100`, a));
    } else if(k === "years"){
      const q = termsQ("medium", used, { yrs2:true, type:"rate" }), n = q.n, N = q.name, a = n.flat * 100, w = n.pAll * 100, Y = yrsN(n.yrs);
      intro = `${N} bought ${an(q.item)} on terms over ${yrsW(n.yrs)}, borrowing ${M(n.B)} and paying ${Mx(n.ext)} in interest. ${N} worked out the flat rate a year:`;
      work = `${Mx(n.ext)} ${DV} ${M(n.B)} ${X} 100 ≈ ${pc1(w)}`;
      fix = `That is the interest for all ${yrsW(n.yrs)}. A rate a year: divide by ${Y}.`;
      right = PR("", "Find the correct flat rate a year, to 1 decimal place.", a, eqp(`${Mx(n.ext)} ${DV} ${M(n.B)} ${DV} ${Y} ${X} 100`, a));
    } else if(k === "real"){
      const q = termsQ("medium", used, { yrs2:true, type:"rate", flatLo:.1 }), n = q.n, N = q.name, a = n.flat * 100, av = r2(n.avg), real = n.ext / (av * n.yrs) * 100, Y = yrsN(n.yrs);
      intro = `${N} borrowed ${M(n.B)} on terms over ${yrsW(n.yrs)} at a flat rate of ${pc1(a)} a year (${Mx(n.ext)} interest). Each repayment pays back some of the loan, so on average only about ${Mx(av)} was owed. ${N} said:`;
      quote = `“A flat rate of ${pc1(a)} a year means I'm paying ${pc1(a)} a year on what I owe.”`;
      fix = `The flat rate is on all ${M(n.B)} for the whole term, but on average only about ${Mx(av)} is owed: the rate on what is owed is about double.`;
      right = PR("", "Find the rate a year on what is really owed, to 1 decimal place.", real, eqp(`${Mx(n.ext)} ${DV} ${Mx(av)} ${DV} ${Y} ${X} 100`, real));
    } else if(k === "backPct"){
      const q = loanQ("spicy", used, { freq:"month" }), n = q.n, N = q.name, k2 = r2(1 + SACC_EST + SACC_MON * q.m), pc = Math.round((k2 - 1) * 100), w = r2(n.TR * (1 - (k2 - 1)));
      intro = `${N} repaid ${M(n.TR)} on a ${BIZ.gecko.n} loan over ${q.m} months (a 20% establishment fee and 4% a month) and worked out how much was borrowed:`;
      work = `20% + ${q.m} ${X} 4% = ${pc}%<br>${M(n.TR)} ${MINUS} ${pc}% of ${M(n.TR)} = ${Mx(w)}`;
      fix = `The fees are a percentage of the amount borrowed, not of the total repaid: each $1 borrowed is $${k2.toFixed(2)} repaid, so divide by ${k2.toFixed(2)}.`;
      right = P$("", "Find the correct amount borrowed.", q.A, eqm(`${M(n.TR)} ${DV} ${k2.toFixed(2)}`, q.A));
    } else {      /* leaseWeek: 4% a week instead of 4% a month */
      const q = leaseQ("medium", used), n = q.n, N = q.name, wp = n.count * 4;
      intro = `${N} rents ${an(q.item)} for ${q.T} months (${n.count} weeks); it costs ${M(q.P)} to buy. ${N} worked out the most the law allows the rent to add up to (the price, plus 4% of it for each month):`;
      work = `${n.count} ${X} 4% = ${wp}%<br>${M(q.P)} + ${wp}% of ${M(q.P)} = ${Mx(r2(q.P * (1 + wp / 100)))}`;
      fix = `It is 4% for each month (${q.T} months), not each week (${n.count} weeks).`;
      right = P$("", "Find the correct limit.", n.capV, eqm(`${M(q.P)} + 0.04 ${X} ${M(q.P)} ${X} ${q.T}`, n.capV));
    }
    return { full:true, pc:2, said:{ intro, work, quote }, mk:k, parts:withLabs([ PT("", "What went wrong?", fix, "", { lines:2 }), right ]) };
  }

  /* =====================================================================
     L  FLUENCY
     ===================================================================== */
  const FKINDS = ["tot", "pay4", "est", "mon", "rent", "int", "extra", "save"];
  function qFluency(L, i, o, used){
    if(!used.fk || !used.fk.length) used.fk = shuffle(FKINDS);
    const k = used.fk.pop(), sw = L === "sweet", sp = L === "spicy" || L === "medium";
    const F = (expr, v, why, int) => ({ expr, val:int ? v : r2(v), vk:int ? "n" : "$", ans:int ? String(v) : Mx(r2(v)), why });
    if(k === "tot"){ const d = pick([100, 150, 200, 250, 300]), N = pick(sw ? [12, 24] : [12, 18, 24, 36, 52]), R = sw ? rnd(4, 20) * 5 : r2(rnd(1500, 12000) / 100);
      return F(`Total: ${M(d)} deposit + ${N} ${X} ${Mx(R)}`, d + N * R, eqm(`${M(d)} + ${N} ${X} ${Mx(R)}`, d + N * R)); }
    if(k === "pay4"){ const P = sw ? 4 * rnd(8, 60) : rnd(60, 400) + pick([.95, .5, .2, 0]); return F(`Each of 4 payments on ${Mx(P)}`, P / 4, eqm(`${Mx(P)} ${DV} 4`, P / 4)); }
    if(k === "est"){ const A = sw ? pick([300, 400, 500, 600, 800, 1000]) : roundTo(rnd(250, 2000), 50); return F(`Establishment fee: 20% of ${M(A)}`, .2 * A, eqm(`0.2 ${X} ${M(A)}`, .2 * A)); }
    if(k === "mon"){ const A = sw ? pick([300, 400, 500, 600, 800, 1000]) : roundTo(rnd(250, 2000), 50), m = pick([3, 4, 6, 9, 12]); return F(`Monthly fees: ${m} months of 4% of ${M(A)}`, m * .04 * A, eqm(`${m} ${X} 0.04 ${X} ${M(A)}`, m * .04 * A)); }
    if(k === "rent"){ const T = sw ? 12 : pick([12, 18, 24, 36]), w = Math.round(T * 52 / 12), x = sw ? rnd(15, 40) : r2(rnd(30, 90) / 2); return F(`Rent: ${T} months (${w} weeks) at ${Mx(x)} a week`, w * x, eqm(`${w} ${X} ${Mx(x)}`, w * x)); }
    if(k === "int"){ const B = roundTo(rnd(5, 30) * 100, 100), r = pick(sw ? [.1, .12, .15, .2] : [.099, .12, .149, .18, .199, .22]), y = sw ? 1 : pick([1, 2, 3]);
      return F(`Flat interest: ${M(B)} at ${pctR(r)} a year for ${y} year${y > 1 ? "s" : ""}`, B * r * y, eqm(`${M(B)} ${X} ${dec(r)} ${X} ${y}`, B * r * y)); }
    if(k === "extra"){ const P = roundTo(rnd(600, 2400), 100) - 1, T = sp ? r2(P * (1 + rnd(8, 40) / 100) + rnd(0, 99) / 100) : P + rnd(6, 60) * 5;
      return F(`The extra: ${Mx(T)} paid for a ${M(P)} item`, T - P, eqm(`${Mx(T)} ${MINUS} ${M(P)}`, T - P)); }
    const P = sw ? roundTo(rnd(100, 600), 10) : priceIn(pick(ITEMS_A)), R = sw ? pick([20, 25, 40, 50]) : pick([50, 60, 75, 80, 100, 120]), n2 = Math.ceil(P / R - 1e-9);
    return F(`Fortnights to save ${M(P)} at ${M(R)} a fortnight`, n2, `${eqn(`${M(P)} ${DV} ${M(R)} ≈ ${(P / R).toFixed(2)}`)}, so ${n2}.`, true);
  }
