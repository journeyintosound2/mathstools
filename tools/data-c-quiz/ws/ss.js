
  /* =====================================================================
     SAMPLES AND SURVEYS — the paper's sections (tools/data-c-quiz/ws/ss.js)
     The order is the teaching tool's tabs: census or sample, how to choose,
     how many?, what did you ask?, read the report; then mistakes. The
     quizzes' makers give most questions; the paper adds a report to check
     line by line, a question to rewrite fairly, a decision table to finish,
     and a survey to plan.
     ===================================================================== */
  const at = (L, i, list) => list[i % list.length];
  const TICK = `<span class="tri"><span>✓</span><span>✗</span><span>?</span></span>`;
  /* ---------- A: census or sample? ---------- */
  function wCen(level, i, o, used){
    const it = freshIt(used, () => samCen(level));
    return fromItem(it, { why:level === "sweet" || level === "medium" || level === "spicy" });
  }
  /* ---------- B: the population and the sample ---------- */
  function wPop(level, i, o, used){
    const it = freshIt(used, () => samPop(level));
    if(it.steps[0].t !== "gaps") return fromItem(it);
    const s = it.steps[0];
    return fromItem(it, { ask:L => paperText(it.q) + (L >= 2 ? " Write the population and the sample." : ""),
      ans:L => L <= 1 ? answerOf(it, L) : PLINE("Population:") + PLINE("Sample:"), key:`Population: <b>${s.gaps[0].ok}</b>. Sample: <b>${s.gaps[1].ok}</b>.` });
  }
  /* ---------- C: ways of choosing a sample ---------- */
  function wMeth(level, i, o, used){
    const K = { sweet:[() => samMeth("sweet"), () => samFair("sweet")], mild:[() => samMeth("mild"), () => samFair("mild")],
      medium:[() => samMeth("medium"), () => samFair("medium"), () => samBest("medium")], spicy:[() => samBest("spicy"), () => samFair("spicy"), () => samMeth("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:it.cat === "dc-meth" && level !== "sweet" });
  }
  /* ---------- D: systematic and stratified samples ---------- */
  function wSysStrat(level, i, o, used){
    const K = { sweet:[() => samSys("sweet")], mild:[() => samSys("mild"), () => samStrat("mild")], medium:[() => samStrat("medium"), () => samSys("medium")],
      spicy:[() => samStrat("spicy"), () => samSys("spicy"), () => samSysPat("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { work:it.steps[0].t === "fields" ? (LVI[level] >= 1 ? 1 : 0) : 0 });
  }
  /* ---------- E: from a sample to the population ---------- */
  function wTown(level, i, o, used){
    const K = { sweet:[() => samPc("sweet"), () => samClose("sweet"), () => samBias("sweet")], mild:[() => samPc("mild"), () => samScale("mild"), () => samBias("mild")],
      medium:[() => samScale("medium"), () => samPc("medium"), () => samBias("medium")], spicy:[() => samScale("spicy"), () => samPc("spicy"), () => samDir("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { work:it.steps[0].t === "fields" ? 1 : 0, why:it.cat === "dc-dir" });
  }
  /* ---------- F: how many? 100 surveys of each size ---------- */
  function wSize(level, i, o, used){
    const K = { sweet:[() => samSize("sweet")], mild:[() => samSize("mild"), () => samSize("sweet")], medium:[() => samWidth("medium"), () => samSize("mild"), () => samBigger("medium")],
      spicy:[() => samWidth("medium"), () => samWidth("spicy"), () => samBigger("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    const wide = /pcDots/.test(it.pic);
    return fromItem(it, { why:level === "spicy" && it.steps[0].t === "mc", fig:wide ? mmPic(it.pic, OPTS.density === "tight" ? 120 : 140) : undefined });
  }
  /* ---------- G: what did you ask? ---------- */
  function wWord(level, i, o, used){
    if((level === "medium" || level === "spicy") && i % 3 === 2){
      const kd = pick(["lead", "load", "dbl"]), c = pick(CTX), w = plainW(c[kd]);
      return { it:{ q:w, ctx:c.id + "rw" }, cc:"", ask:`The survey asks: ${qt(w)} What is wrong with it? Rewrite it as a fair question.`,
        fig:"", ans:L => PLINE("What's wrong:") + PLINE("A fair question:") + (L >= 3 ? wls(1) : ""), key:`${WKIND[kd]}. A fair question: <b>${qt(c.q)}</b>`, why:CONCW[kd] };
    }
    const K = { sweet:[() => repWord("sweet"), () => repWords("sweet")], mild:[() => repWord("mild"), () => repWords("mild"), () => repWpc("mild")],
      medium:[() => repWord("medium"), () => repFairQ("medium"), () => repWpc("medium")], spicy:[() => repWord("spicy"), () => repWpc("medium"), () => repFairQ("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    return fromItem(it, { why:level !== "sweet" && it.steps[0].t === "mc" && it.cat === "dc-word", work:it.steps[0].t === "fields" ? 1 : 0 });
  }
  /* ---------- H: who didn't answer? ---------- */
  function wNr(level, i, o, used){
    const it = freshIt(used, () => repNr(level));
    return fromItem(it, { work:it.steps[0].t === "fields" ? 1 : 0, why:level === "mild" });
  }
  /* ---------- I: read the report (the whole checklist) ---------- */
  function wReport(level, i, o, used){
    const keys = Object.keys(REPORTS), key = keys.filter(k => !used.has("rep" + k))[0] || pick(keys);
    used.add("rep" + key);
    const rp = REPORTS[key], ck = CHECK.filter(([k]) => rp.check[k]);
    const fig = mmPic(PC.report(rp), 0).replace('<div class="pcRep">', '<div class="pcRep paper">');
    const L0 = LVI[level];
    const rows = key => ck.map(([k, t]) => `<tr><td class="ckQ">${t}</td><td class="ckT">${key ? `<b class="ck${rp.check[k][0]}">${{ ok:"✓", bad:"✗", unk:"?" }[rp.check[k][0]]}</b>` : TICK}</td>${L0 >= 1 || key ? `<td class="ckW">${key ? rp.check[k][1] : ""}</td>` : ""}</tr>`).join("");
    const table = key => `<table class="ckTab"><tr><th>The checklist</th><th>Circle one</th>${L0 >= 1 || key ? "<th>Why</th>" : ""}</tr>${rows(key)}</table>`;
    return { it:{ q:rp.head, ctx:"rep" + key }, cc:"wsRep", side:false,
      ask:`Read the report. Go through the checklist: circle ✓ (fine), ✗ (a problem) or ? (can't tell)${L0 >= 1 ? " and say why" : ""}. Then write a fairer headline.`,
      fig, body:table(false), bodyKey:table(true), ans:() => PLINE("A fairer headline:"),
      key:`A fairer headline: <b>${rp.fix.head}</b>`, why:rp.fix.note };
  }
  /* ---------- J: misleading graphs ---------- */
  function wGraph(level, i, o, used){
    const K = { sweet:[() => repPict("sweet"), () => repAxis("sweet")], mild:[() => repAxis("mild"), () => repPict("mild"), () => repHeadNum("mild")],
      medium:[() => repAxis("medium"), () => repPict("medium"), () => repHeadNum("medium")], spicy:[() => repAxis("spicy"), () => repPict("spicy"), () => repHeadNum("spicy")] }[level];
    const it = freshIt(used, at(level, i, K));
    /* on paper the axis report's own graph is enough: no need for the whole report */
    if(it.cat === "dc-axis" && /pcRep/.test(it.pic)) it.pic = PC.graph(REPORTS.axis.graph, { title:"Burglaries reported in Wattleford" });
    if(it.cat === "dc-pict" && /pcRep/.test(it.pic)) it.pic = PC.graph(REPORTS.pict.graph, { title:"Fish landed at the wharf" });
    return fromItem(it, { work:it.steps[0].t === "fields" ? 1 : 0, why:it.cat === "dc-headn" && level !== "sweet" });
  }
  /* ---------- K: deciding with data (the tool's decisions, the column to finish) ---------- */
  function wDecide(level, i, o, used){
    if(level === "sweet" || level === "mild" || i % 2 === 0){
      const keys = level === "sweet" ? ["rain", "cross"] : ["cross", "insure", "rain", "recall"], k = keys.filter(x => !used.has("dec" + x))[0] || pick(keys);
      used.add("dec" + k);
      const D = DECIDE[k], blank = level === "sweet" || level === "mild";
      const tab = key => `<table class="dTab pap"><tr>${D.cols.map(c => `<th>${c}</th>`).join("")}<th class="nc">${D.newCol}</th></tr>${D.rows.map((r, j) => `<tr>${r.map(c => `<td>${c}</td>`).join("")}<td class="nc">${key ? `<b>${D.vals[j]}</b>` : ""}</td></tr>`).join("")}</table>`;
      return { it:{ q:D.ask, ctx:"dec" + k }, cc:"wsDec", ask:`${D.ask} ${blank ? "Fill in the last column, then decide." : "Fill in the last column, decide, and say what the numbers can't tell you."}`,
        fig:"", body:tab(false), bodyKey:tab(true), ans:L => wls(L >= 2 ? 1 : 0) + PLINE("We would:") + (L >= 2 ? PLINE("The numbers can't tell us:") : ""),
        key:`We would: <b>${D.ok}</b>. ${D.work.map(w => w.join(" ")).join("; ")}.`, why:D.decide };
    }
    const it = freshIt(used, () => repDec(level));
    return fromItem(it, { work:it.steps[0].t === "fields" ? 1 : 0 });
  }
  /* ---------- L: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const it = freshIt(used, i % 2 ? () => repMis(level) : () => samMis(level));
    return fromItem(it, { why:level !== "sweet" });
  }
  /* ---------- M (extra): plan a survey ---------- */
  function wPlan(level, i, o, used){
    const c = CTX[i % CTX.length];
    const rows = [["The population", "Who is the question about?"], ["The sample size", "How many will you ask? Why that many?"], ["How you will choose them", "Which way, and why is it fair?"],
      ["Your survey question", "Write it fairly, with choices for every answer."], ["Getting replies", "How will you make sure most people answer?"], ["Keeping it safe", "No names needed? Who sees the answers?"]];
    const tab = `<table class="planTab">${rows.map(([a, b]) => `<tr><th>${a}<small>${b}</small></th><td></td></tr>`).join("")}</table>`;
    return { it:{ q:c.q, ctx:"plan" + c.id }, cc:"wsPlan", ask:`The council of ${TOWN} (${NPOP} people aged 12 and over) wants to know: ${qt(c.q)} Plan a survey it could trust.`,
      fig:"", body:tab, bodyKey:`<div class="keyAns">For example: the population is the ${NPOP} people of ${TOWN} aged 12 and over; a sample of about 40 to 80; a simple random sample from the council's list (or stratified by age group, because opinions differ with age); the question ${qt(c.q)} with the choices Yes, No, Not sure; follow up the people who don't reply; no names, and the answers kept by the council only.</div>`,
      ans:() => "", key:"", why:"Any plan that names the population, chooses fairly, asks a fair question and thinks about who won't reply." };
  }

  const TYPES = [
    { k:"A", col:"#1e3a8a", bg:"#eff6ff", n:2, title:"Census or sample?",
      desc:"Should it be a census (every one) or a sample (just some), and why: too many, too slow, testing destroys it, or every one matters.",
      ex:() => `crash-testing cars: a sample`, head:() => "Census or sample? Circle one.", cols:two, make:mk(wCen), card },
    { k:"B", col:"#4338ca", bg:"#eef2ff", n:2, title:"The population and the sample",
      desc:"The population is everyone the question is about; the sample is the ones actually asked or measured.",
      ex:() => `30 of 600 students: the sample`, head:() => "Name the population and the sample.", cols:two, make:mk(wPop), card },
    { k:"C", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Ways of choosing a sample",
      desc:"Simple random, systematic, stratified, convenience and self-selected: name the way from a description, say whether it is likely to be fair or biased, and choose the best way for a situation.",
      ex:() => `names from a hat: simple random`, head:() => "How were they chosen? Circle the letter.", cols:two, make:mk(wMeth), card },
    { k:"D", col:"#0369a1", bg:"#f0f9ff", n:2, title:"Systematic and stratified samples",
      desc:"Every kth person on a list (k = population ÷ sample size, from a random start); each group's share in a stratified sample, so the shares add up; a list with a pattern.",
      ex:() => `400 ÷ 40 = every 10th`, head:() => "Work it out.", cols:two, make:mk(wSysStrat), card },
    { k:"E", col:"#15803d", bg:"#f0fdf4", n:2, title:"From a sample to the population",
      desc:"The percentage in a sample, an estimate for the whole population, how far a sample is from a census, and which way a biased sample goes.",
      ex:() => `23 of 40 = 57.5%, about 230 of 400`, head:() => "Use the sample.", cols:two, make:mk(wTown), card },
    { k:"F", col:"#7c3aed", bg:"#faf5ff", n:1, title:"How many? Sample size",
      desc:"100 surveys of 10, 40 and 160 people as dot plots: bigger samples wobble less (four times as many people, about half the spread), and the middle 90. A bigger biased sample is still biased.",
      ex:() => `samples of 160 wobble least`, head:() => "100 surveys of each size.", cols:full, make:mk(wSize), card },
    { k:"G", col:"#db2777", bg:"#fdf2f8", n:2, title:"What did you ask?",
      desc:"Leading questions, loaded words, two questions in one and missing choices; the words that push; how much the words changed the answers; the fairest question; Medium and Spicy rewrite a question fairly.",
      ex:() => `“Don't you agree…?”: leading`, head:() => "The survey question.", cols:two, make:mk(wWord), card },
    { k:"H", col:"#be123c", bg:"#fff1f2", n:1, title:"Who didn't answer?",
      desc:"A survey posted to 100 people chosen at random, and the replies: the percentage of the replies, why the replies may not be like everyone, and (Medium, Spicy) the lowest and highest possible answers.",
      ex:() => `24 of 30 replies = 80%`, head:() => "Who didn't answer?", cols:two, make:mk(wNr), card },
    { k:"I", col:"#b45309", bg:"#fffbeb", n:1, title:"Read the report",
      desc:"A made-up news report, checked line by line: who was asked, how many, how they were chosen, what was asked, who paid, the graph and the headline (✓, ✗ or ?, and why from Mild). Then a fairer headline.",
      ex:() => `self-selected poll: ✗`, head:() => "Check the report.", cols:full, make:mk(wReport), card },
    { k:"J", col:"#c2410c", bg:"#fff7ed", n:2, title:"Misleading graphs and headlines",
      desc:"A scale that doesn't start at 0 (how many times as tall the bar looks, and the real increase), a picture twice as tall and twice as wide (four times the area), and headlines that say more than the numbers.",
      ex:() => `looks 3 times as tall; really up 8%`, head:() => "Does the graph (or headline) mislead?", cols:two, make:mk(wGraph), card },
    { k:"K", col:"#166534", bg:"#f0fdf4", n:1, title:"Deciding with data",
      desc:"Decisions by councils, insurers, schools and companies: crashes for every 1,000 cars, expected cost (chance × cost), an estimate for a batch from a sample. Finish the table, then decide.",
      ex:() => `0.7 × $1,000 = $700`, head:() => "Decide with the data.", cols:full, make:mk(wDecide), card },
    { k:"L", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"Someone's claim: a big sample from one place is accurate, a census is always better, a sample gives the exact answer, the replies speak for everyone, a tall bar means it tripled. Say what is wrong.",
      ex:() => `“500 people outside the gym”`, head:() => "Spot the mistake: what is wrong?", cols:two, make:mk(wMis), card },
    { k:"M", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Plan a survey",
      desc:"Plan a survey the council could trust: the population, the sample size, how to choose fairly, a fair question with choices, getting replies, and keeping answers safe. Leads into the Statistical Inquiry Planner.",
      ex:() => `a fair plan`, head:() => "Plan a survey.", cols:full, make:mk(wPlan), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${TOWN} (400 people) and a skate park</span></div>`
      + `<div class="exLine"><span class="k">SAMPLE</span>${W("A simple random sample of 40 (everyone had the same chance):")} <span class="nw">23</span> ${W("say yes.")} <span class="nw">23 ÷ 40 × 100 = 57.5%</span></div>`
      + `<div class="exLine"><span class="k">TOWN</span>${W("An estimate for the whole town:")} <span class="nw">57.5% of 400 = 230</span> ${W("people (a census found 213: close, not exact).")}</div>`
      + `<div class="exLine"><span class="k">BIAS</span>${W("40 people outside the skate shop:")} <span class="nw">77.5%</span> ${W("say yes. They are mostly young people, who want a skate park: the sample is")} <span class="w kw">biased</span>${W(", too high. Asking 160 there would still be too high.")}</div>`
      + `<div class="exLine"><span class="k">ASK</span>${W("“Don't you agree Wattleford needs a skate park?” is a")} <span class="w kw">leading question</span>${W(". Fair: “Should the council build a skate park in Wattleford?”")}</div></div></div>`;
  }
  startPage({ title:"Data Analysis C: Samples and Surveys", paper:"Data Analysis C: Samples and Surveys", code:"Stage 5 Path · MA5-DAT-P-01",
    types:TYPES, levels:LV_(["census or sample, fair or biased", "five ways to choose, shares, wording", "new numbers, limits, decisions", "bounds, patterns, margins, mistakes"]), example,
    yourTurn:n => [
      `Write a situation where a sample is better than a census, and one where a census is better. Give a reason for each.`,
      `Describe a way of choosing 30 students from your school that would be biased. Then describe a fair way.`,
      `Write a leading question about something at your school. Then rewrite it fairly.`,
      `Find (or make up) a graph whose scale doesn't start at 0. How big does the change look, and how big is it really?`,
      `Make up a "spot the mistake" claim about a survey for a partner, with the answer.`
    ][n % 5],
    api:{ wCen, wPop, wMeth, wSysStrat, wTown, wSize, wWord, wNr, wReport, wGraph, wDecide, wMis, wPlan } });
