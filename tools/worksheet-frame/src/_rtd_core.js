  const SITE = "https://www.millsmathstools.au";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
  const randInt = (lo,hi) => lo + Math.floor(Math.random()*(hi-lo+1));
  const pick = a => a[Math.floor(Math.random()*a.length)];

  const DIVISORS = [2,3,4,5,6,7,8,9,10,12,15,20,25,50];
  const SMALL = d => d <= 10;

  /* ===================== worksheet language (EN / Arabic / Farsi) =====================
     Same convention as the other creators: the chosen language on top, English
     beneath. Every numeral stays Western and LTR, isolated with <bdi> so it does
     not flip inside a right-to-left sentence.
     NOTE: the AR/FA strings want a fluent proofread, as in the other creators. */
  let LANG = "en";
  try{ LANG = localStorage.getItem("mmt-ratiotable-ws-lang") || "en"; }catch(_){ }

  function TR(o){
    if(o == null) return "";
    if(typeof o === "string") return o;
    if(LANG === "en" || !o[LANG]) return o.en || "";
    return '<span class="tl" dir="rtl" lang="' + LANG + '">' + o[LANG] + '</span>'
         + '<span class="el" dir="ltr">' + o.en + '</span>';
  }
  /* one-line version for table headers and chips, where two stacked lines
     would blow the row height apart */
  function TR1(o){
    if(o == null) return "";
    if(typeof o === "string") return o;
    if(LANG === "en" || !o[LANG]) return o.en || "";
    return '<bdi dir="rtl" lang="' + LANG + '">' + o[LANG] + '</bdi>';
  }

  const WS = {
    name:    { en:"Name", ar:"الاسم", fa:"نام" },
    date:    { en:"Date", ar:"التاريخ", fa:"تاریخ" },
    groups:  { en:"Groups", ar:"عدد المجموعات", fa:"تعداد گروه‌ها" },
    total:   { en:"Total", ar:"المجموع", fa:"مجموع" },
    goal:    { en:"Goal", ar:"الهدف", fa:"هدف" },
    check:   { en:"Check", ar:"تحقّق", fa:"بررسی" },
    plotAx:  { en:"Groups", ar:"المجموعات", fa:"گروه‌ها" },
    plotAy:  { en:"Total", ar:"المجموع", fa:"مجموع" },
    design:  { en:"Write a question of your own", ar:"اكتب سؤالك الخاص", fa:"سؤال خودت را بنویس" },
    designText:{ en:"Write a division of your own, build a table for it and find the answer.",
                 ar:"اكتب عملية قسمة من عندك، أنشئ جدولًا لها وجد الإجابة.",
                 fa:"یک تقسیم از خودت بنویس، برای آن یک جدول بساز و پاسخ را پیدا کن." },
    think:   { en:"Which rows helped?", ar:"أي الصفوف ساعدت؟", fa:"کدام سطرها کمک کردند؟" },
    which:   { en:"Go back to one table you have finished. Which two or three rows did the work? Write them down and say why you chose them.",
               ar:"عد إلى جدول أنهيته. أي صفين أو ثلاثة صفوف قامت بالعمل؟ اكتبها ووضّح لماذا اخترتها.",
               fa:"به یکی از جدول‌هایی که تمام کرده‌ای برگرد. کدام دو یا سه سطر کار را انجام دادند؟ آن‌ها را بنویس و بگو چرا آن‌ها را انتخاب کردی." }
  };

  const SECTIONS = {
    finish: { letter:"A", head:{
      en:"Finish the table. Some rows are done for you. Fill in the rest, then write the answer.",
      ar:"أكمل الجدول. بعض الصفوف مكتملة. أكمل الباقي، ثم اكتب الإجابة.",
      fa:"جدول را کامل کن. بعضی سطرها انجام شده‌اند. بقیه را پر کن، سپس پاسخ را بنویس." } },
    build:  { letter:"B", head:{
      en:"Build your own table. You are given one group. Choose the rows that help you reach the goal.",
      ar:"أنشئ جدولك بنفسك. لديك مجموعة واحدة. اختر الصفوف التي تساعدك على الوصول إلى الهدف.",
      fa:"جدول خودت را بساز. یک گروه به تو داده شده است. سطرهایی را انتخاب کن که تو را به هدف می‌رسانند." } },
    plot:   { letter:"C", head:{
      en:"Plot it. Fill the table, plot each row as a point, then join them with a ruler.",
      ar:"ارسمها. أكمل الجدول، وارسم كل صف كنقطة، ثم صل بينها بالمسطرة.",
      fa:"رسم کن. جدول را پر کن، هر سطر را به‌صورت یک نقطه رسم کن، سپس با خط‌کش آن‌ها را وصل کن." } },
    word:   { letter:"D", head:{
      en:"Use it. Build a table to answer the question.",
      ar:"طبّقها. أنشئ جدولًا للإجابة عن السؤال.",
      fa:"از آن استفاده کن. برای پاسخ به سؤال یک جدول بساز." } }
  };

  /* Word problems. Every one asks HOW MANY GROUPS OF a given size fit — the
     quotitive reading — because that is the question the table's left column
     answers. The sibling Division by Grouping paper is the mirror image and is
     all sharing questions; mixing the two here would make the goal row mean
     two different things. {n} and {d} are filled with Western numerals inside
     <bdi>. */
  const WORDS = [
    { en:"A baker packs {d} muffins into each box. How many boxes does it take for {n} muffins?",
      ar:"يضع خبّاز {d} كعكة في كل صندوق. كم صندوقًا يلزم لـ {n} كعكة؟",
      fa:"یک نانوا در هر جعبه {d} کیک می‌گذارد. برای {n} کیک چند جعبه لازم است؟" },
    { en:"A netball team has {d} players. How many teams can be made from {n} players?",
      ar:"فريق كرة الشبكة يتكوّن من {d} لاعبين. كم فريقًا يمكن تكوينه من {n} لاعبًا؟",
      fa:"هر تیم نت‌بال {d} بازیکن دارد. از {n} بازیکن چند تیم می‌توان ساخت؟" },
    { en:"Each carton holds {d} bottles. How many cartons are needed for {n} bottles?",
      ar:"كل صندوق يتّسع لـ {d} زجاجة. كم صندوقًا يلزم لـ {n} زجاجة؟",
      fa:"هر کارتن {d} بطری جا می‌دهد. برای {n} بطری چند کارتن لازم است؟" },
    { en:"A ticket to the school disco costs ${d}. How many tickets can be bought with ${n}?",
      ar:"تذكرة حفلة المدرسة تكلّف {d} دولارًا. كم تذكرة يمكن شراؤها بـ {n} دولارًا؟",
      fa:"بلیت جشن مدرسه {d} دلار است. با {n} دلار چند بلیت می‌توان خرید؟" },
    { en:"Ribbon is cut into lengths of {d} cm. How many lengths come from {n} cm of ribbon?",
      ar:"يُقصّ الشريط إلى قطع طول كل منها {d} سم. كم قطعة تنتج من {n} سم من الشريط؟",
      fa:"روبان به قطعه‌های {d} سانتی‌متری بریده می‌شود. از {n} سانتی‌متر روبان چند قطعه به دست می‌آید؟" },
    { en:"A minibus seats {d} students. How many minibuses are needed for {n} students?",
      ar:"تتّسع الحافلة الصغيرة لـ {d} طالبًا. كم حافلة تلزم لـ {n} طالبًا؟",
      fa:"هر مینی‌بوس {d} دانش‌آموز جا می‌دهد. برای {n} دانش‌آموز چند مینی‌بوس لازم است؟" }
  ];

  function allowedDivisors(){
    return Array.from(document.querySelectorAll(".divChip"))
      .filter(c => c.getAttribute("aria-pressed") === "true")
      .map(c => parseInt(c.dataset.d, 10));
  }
  /* ------------------------------------------------------------ questions */
  /* The route the answer key shows: the quotient split by place value, because
     10 and 8 are exactly the two rows a ratio table wants and exactly the
     digits a student will later write above a division bracket. */
  function chunksOf(q){
    const out = [];
    let left = q, unit = 1;
    while(unit * 10 <= left) unit *= 10;
    while(left > 0){
      const part = Math.floor(left / unit) * unit;
      if(part > 0){ out.push(part); left -= part; }
      unit = Math.floor(unit / 10) || 1;
      if(unit < 1) break;
    }
    return out;
  }

  function makeNumbers(level, divisors){
    /* A level narrows the pool; an empty pool falls back rather than printing
       nothing, so ticking only 2 and 3 still gives a Spicy paper. */
    const wants = (level === "medium" || level === "spicy") ? divisors.filter(d => !SMALL(d))
                                                            : divisors.filter(SMALL);
    const pool = wants.length ? wants : divisors;
    for(let t=0;t<80;t++){
      const d = pick(pool);
      let q;
      if(level === "sweet")       q = randInt(4, 12);
      else if(level === "mild")   q = randInt(6, 20);
      else if(level === "medium") q = randInt(6, 20);
      else                        q = randInt(12, 32);
      /* A quotient that is a round ten every time hides the combining move:
         10 groups alone would answer it. */
      if(q % 10 === 0) q += pick([1,2,3,-1,-2]);
      if(q < 3) continue;
      const dividend = d * q;
      if(dividend < 18 || dividend > 1800) continue;
      return { dividend, divisor:d, quotient:q, chunks:chunksOf(q) };
    }
    return { dividend:270, divisor:15, quotient:18, chunks:[10,8] };
  }

  function makeQ(kind, level, divisors){
    const n = makeNumbers(level === "mixed" ? "mild" : level, divisors);
    const q = Object.assign({ kind, level }, n);
    if(kind === "word") q.word = pick(WORDS);
    return q;
  }

  /* --------------------------------------------------------------- drawing */
  function sentenceHTML(q){
    return '<span class="qSentence"><span>' + q.dividend + '</span><span>&divide;</span>'
         + '<span>' + q.divisor + '</span><span>=</span><span class="blank"></span></span>';
  }

  /* The given rows. A "finish the table" question is handed the unit rate and
     one friendly multiple of it — never a row that is most of the way there,
     because then the only move left is a single addition. */
  function givenRows(q, kind){
    const rows = [{ g:1, t:q.divisor }];
    if(kind === "finish"){
      const step = q.quotient >= 20 ? 10 : (q.quotient >= 10 ? 5 : 2);
      rows.push({ g:step, t:step * q.divisor });
    }
    return rows;
  }

  function tableHTML(q, opts, kind){
    const given = givenRows(q, kind);
    /* a plot card is as tall as its grid, so its table gets the extra rows
       rather than leaving a hole beside the drawing */
    const want = opts.blanks + (kind === "plot" ? 2 : 0);
    const blanks = Math.max(2, want - (given.length - 1));
    let body = "";
    given.forEach(r => {
      body += '<tr class="given"><td>' + r.g + '</td><td>' + r.t + '</td></tr>';
    });
    for(let i=0;i<blanks;i++) body += '<tr><td></td><td></td></tr>';
    body += '<tr class="goal"><td><span class="goalTag">' + TR1(WS.goal) + '</span></td>'
          + '<td class="tot">' + q.dividend + '</td></tr>';
    return '<div class="rtWrap"><table class="rt" style="--rowH:' + opts.rowH + 'px">'
         + '<thead><tr><th>' + TR1(WS.groups) + '<br>of ' + q.divisor + '</th>'
         + '<th>' + TR1(WS.total) + '</th></tr></thead>'
         + '<tbody>' + body + '</tbody></table></div>';
  }

  /* Axis steps come from the numbers on the page, not from the answer being
     hidden — but the maximum is deliberately rounded WELL past the quotient so
     the axis never quietly announces it. */
  const STEPS = [1,2,5,10,20,25,50,100,200,250,500,1000,2000];
  function axisFor(v, maxTicks){
    for(const s of STEPS){ if(Math.ceil(v/s) <= maxTicks) return { step:s, max:s*Math.ceil(v/s) }; }
    const s = STEPS[STEPS.length-1];
    return { step:s, max:s*Math.ceil(v/s) };
  }

  function gridSVG(q){
    const W = 132, H = 108, L = 20, R = 5, T = 13, B = 16;
    const pw = W - L - R, ph = H - T - B;
    const ax = axisFor(q.quotient * 1.35, 6);
    const ay = axisFor(q.dividend * 1.18, 6);
    const X = g => L + (g / ax.max) * pw;
    const Y = t => T + ph - (t / ay.max) * ph;
    let s = "";

    /* graph paper: five minor divisions inside every major one, so a point can
       actually be placed rather than estimated */
    for(let i=0; i*ax.step <= ax.max; i++){
      for(let j=1;j<5;j++){
        const x = X(i*ax.step + j*ax.step/5);
        if(x <= L + pw + .01) s += '<line class="gr" x1="'+x.toFixed(1)+'" y1="'+T+'" x2="'+x.toFixed(1)+'" y2="'+(T+ph)+'"/>';
      }
    }
    for(let i=0; i*ay.step <= ay.max; i++){
      for(let j=1;j<5;j++){
        const y = Y(i*ay.step + j*ay.step/5);
        if(y >= T - .01) s += '<line class="gr" x1="'+L+'" y1="'+y.toFixed(1)+'" x2="'+(L+pw)+'" y2="'+y.toFixed(1)+'"/>';
      }
    }
    for(let v=ax.step; v<=ax.max; v+=ax.step){
      s += '<line class="grMaj" x1="'+X(v).toFixed(1)+'" y1="'+T+'" x2="'+X(v).toFixed(1)+'" y2="'+(T+ph)+'"/>';
      s += '<text class="tk" x="'+X(v).toFixed(1)+'" y="'+(T+ph+6)+'" text-anchor="middle">'+v+'</text>';
    }
    for(let v=ay.step; v<=ay.max; v+=ay.step){
      s += '<line class="grMaj" x1="'+L+'" y1="'+Y(v).toFixed(1)+'" x2="'+(L+pw)+'" y2="'+Y(v).toFixed(1)+'"/>';
      s += '<text class="tk" x="'+(L-2)+'" y="'+(Y(v)+2).toFixed(1)+'" text-anchor="end">'+v+'</text>';
    }
    s += '<text class="tk" x="'+(L-2)+'" y="'+(T+ph+2)+'" text-anchor="end">0</text>';

    /* the goal, drawn for them: the table's bottom row, on the grid */
    s += '<line class="goalLine" x1="'+L+'" y1="'+Y(q.dividend).toFixed(1)+'" x2="'+(L+pw)+'" y2="'+Y(q.dividend).toFixed(1)+'"/>';
    s += '<text class="goalLab" x="'+(L+pw-2)+'" y="'+(Y(q.dividend)-2).toFixed(1)+'" text-anchor="end">'+q.dividend+'</text>';

    s += '<line class="ax" x1="'+L+'" y1="'+T+'" x2="'+L+'" y2="'+(T+ph)+'"/>';
    s += '<line class="ax" x1="'+L+'" y1="'+(T+ph)+'" x2="'+(L+pw)+'" y2="'+(T+ph)+'"/>';
    s += '<text class="axLab" x="'+(L+pw)+'" y="'+(H-2)+'" text-anchor="end">'+esc(TR1(WS.plotAx).replace(/<[^>]*>/g,""))+'</text>';
    s += '<text class="axLab" x="0" y="5" text-anchor="start">'+esc(TR1(WS.plotAy).replace(/<[^>]*>/g,""))+'</text>';

    return '<div class="gridWrap"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Empty grid, groups against total">'+s+'</svg></div>';
  }

  function cardHTML(q, idx, opts){
    const withGrid = (q.kind === "plot" || opts.grid) && opts.cols <= 3;
    const wide = (q.kind === "plot" && opts.cols >= 2) ? " wide" : "";
    let body = '<div class="qTop"><span class="qNum ' + q.level + '">' + idx + '</span>'
             + (q.kind === "word" ? "" : sentenceHTML(q)) + '</div>';

    if(q.kind === "word"){
      const txt = {};
      ["en","ar","fa"].forEach(L => {
        txt[L] = (q.word[L] || q.word.en)
          .replace("{n}", '<bdi>' + q.dividend + '</bdi>')
          .replace("{d}", '<bdi>' + q.divisor + '</bdi>');
      });
      body += '<div class="qWord">' + TR(txt) + '</div>';
    }

    const tab = tableHTML(q, opts, q.kind);
    if(withGrid) body += '<div class="plotRow">' + tab + gridSVG(q) + '</div>';
    else body += tab;

    /* Cards in one grid row are as tall as the tallest, so the check line is
       pushed to the BOTTOM — the spare room then reads as space to write in
       rather than a hole in the middle of a question. */
    body += '<div class="qFill"></div>';
    if(opts.check){
      body += '<div class="qFoot"><span>' + TR1(WS.check) + '</span>'
            + '<span class="chk"><span class="blank"></span> &times; ' + q.divisor + ' = ' + q.dividend + '</span></div>';
    }
    return '<div class="qCard rtd' + wide + '">' + body + '</div>';
  }

  /* The parts the key's route is built from. Above ten that is place value,
     because 10 and 8 are the two rows a ratio table wants and the digits a
     student will later write above a division bracket. Under ten, place value
     gives one part and no route at all, so a five is taken out instead —
     5 + 3 is a pair of known products, and 8 on its own is the answer. */
  function routeOf(q){
    if(q.quotient >= 10) return chunksOf(q.quotient);
    if(q.quotient > 5) return [5, q.quotient - 5];
    return [q.quotient];
  }

  function keyCardHTML(q, idx){
    /* The key is a table, because the method is a table. No row is printed
       twice: 11 groups is 10 + 1, and the 1 is the row it already started on. */
    const parts = routeOf(q);
    const rows = [{ g:1, t:q.divisor, how:"the start" }];
    const add = (g, how) => { if(!rows.some(r => r.g === g)) rows.push({ g:g, t:g*q.divisor, how:how }); };
    parts.forEach(c => add(c, c + " &times; " + q.divisor));
    if(rows[rows.length-1].g !== q.quotient) add(q.quotient, parts.join(" + ") + " groups");
    let tab = "";
    rows.forEach(r => {
      tab += '<tr><td>' + r.g + '</td><td>' + r.t + '</td><td class="how">' + r.how + '</td></tr>';
    });
    return '<div class="qCard rtd' + (q.kind === "plot" ? " wide" : "") + '">'
      + '<div class="qTop"><span class="qNum ' + q.level + '">' + idx + '</span>'
      + '<span class="keyAns">' + q.dividend + ' &divide; ' + q.divisor + ' = ' + q.quotient + '</span></div>'
      + '<table class="keyTab"><tbody>' + tab + '</tbody></table>'
      + '<div class="keyWhy">One route of many. <b>' + q.quotient + ' &times; ' + q.divisor + ' = ' + q.dividend + '</b>, '
      + 'so ' + q.dividend + ' &divide; ' + q.divisor + ' = ' + q.quotient + '.</div>'
      + '</div>';
  }

