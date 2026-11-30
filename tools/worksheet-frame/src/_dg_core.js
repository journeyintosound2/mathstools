  const SITE = "https://www.millsmathstools.au";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));

  /* Same packing as the teaching tool, so a bubble diagram on paper is the
     one the class saw on the board. A short row is centred, so it sits in
     the gaps of the row above. */
  const PACK = {
    2:[2], 3:[3], 4:[2,2], 5:[3,2], 6:[3,3],
    7:[4,3], 8:[4,4], 9:[3,3,3], 10:[5,5]
  };

  /* ===================== worksheet language (EN / Arabic / Farsi) =====================
     Same convention as the other creators: the chosen language on top, English
     beneath. Every numeral stays Western and LTR, isolated with <bdi> so it does
     not flip inside a right-to-left sentence.
     NOTE: the AR/FA strings want a fluent proofread, as in the other creators. */
  let LANG = "en";
  try{ LANG = localStorage.getItem("mmt-divgroup-ws-lang") || "en"; }catch(_){ }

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
    name:   { en:"Name", ar:"الاسم", fa:"نام" },
    date:   { en:"Date", ar:"التاريخ", fa:"تاریخ" },
    inEach: { en:"In each", ar:"في كل مجموعة", fa:"در هر گروه" },
    shares: { en:"That shares out", ar:"هذا يوزّع", fa:"این مقدار توزیع می‌شود" },
    left:   { en:"Left", ar:"الباقي", fa:"باقی‌مانده" },
    check:  { en:"Check", ar:"تحقّق", fa:"بررسی" },
    leftOver:{ en:"Left over", ar:"الباقي", fa:"باقی‌مانده" },
    working:{ en:"Working", ar:"الحل", fa:"محاسبه" },
    design: { en:"Design your own question", ar:"صمّم سؤالك الخاص", fa:"سؤال خودت را طراحی کن" },
    designText:{ en:"Write a division question of your own, draw the bubbles and share it out.",
              ar:"اكتب سؤال قسمة من عندك، ارسم الدوائر ووزّع العدد.",
              fa:"یک سؤال تقسیم از خودت بنویس، حباب‌ها را بکش و عدد را تقسیم کن." },
    think:  { en:"Think about it", ar:"فكّر في ذلك", fa:"دربارهٔ آن فکر کن" },
    fewer:  { en:"Go back to one question you have finished. Could you have shared it out in fewer rounds? Show how.",
              ar:"عد إلى سؤال أنهيته. هل كان بإمكانك التوزيع في جولات أقل؟ وضّح كيف.",
              fa:"به یکی از سؤال‌هایی که تمام کرده‌ای برگرد. آیا می‌توانستی با مراحل کمتری تقسیم کنی؟ نشان بده چگونه." }
  };

  const SECTIONS = {
    share:  { letter:"A", head:{
      en:"Share it out. Put the same amount in every bubble.",
      ar:"وزّع العدد. ضع المقدار نفسه في كل دائرة.",
      fa:"تقسیم کن. در هر حباب مقدار یکسان بگذار." } },
    rem:    { letter:"B", head:{
      en:"Share out as much as you can. Some will be left over — write it in the box.",
      ar:"وزّع أكبر قدر ممكن. سيبقى بعضها — اكتبه في المربع.",
      fa:"تا جایی که می‌توانی تقسیم کن. مقداری باقی می‌ماند — آن را در کادر بنویس." } },
    draw:   { letter:"C", head:{
      en:"Draw your own bubbles. Draw one bubble for each group, then share the number out.",
      ar:"ارسم دوائرك بنفسك. ارسم دائرة لكل مجموعة، ثم وزّع العدد.",
      fa:"حباب‌های خودت را بکش. برای هر گروه یک حباب بکش، سپس عدد را تقسیم کن." } },
    word:   { letter:"D", head:{
      en:"Use it. Show how you shared it out.",
      ar:"طبّقها. وضّح كيف وزّعت العدد.",
      fa:"از آن استفاده کن. نشان بده چگونه تقسیم کردی." } }
  };

  /* Word problems. Every one is a SHARING question — a number split into a
     given number of equal groups — because that is what the bubbles model.
     "How many groups of 6 are there?" is a different picture and is not asked
     here. {n} and {d} are filled with Western numerals inside <bdi>. */
  const WORDS = [
    { en:"{n} pencils are shared equally between {d} students. How many pencils does each student get?",
      ar:"يتم توزيع {n} قلم رصاص بالتساوي على {d} طلاب. كم قلمًا يحصل عليه كل طالب؟",
      fa:"{n} مداد به‌طور مساوی بین {d} دانش‌آموز تقسیم می‌شود. هر دانش‌آموز چند مداد می‌گیرد؟" },
    { en:"{n} students are put into {d} equal teams. How many students are in each team?",
      ar:"يتم تقسيم {n} طالبًا إلى {d} فرق متساوية. كم طالبًا في كل فريق؟",
      fa:"{n} دانش‌آموز به {d} تیم مساوی تقسیم می‌شوند. در هر تیم چند دانش‌آموز است؟" },
    { en:"The canteen has {n} muffins to pack into {d} equal trays. How many muffins go on each tray?",
      ar:"لدى المقصف {n} كعكة ليضعها في {d} صوانٍ متساوية. كم كعكة في كل صينية؟",
      fa:"بوفه {n} کیک دارد تا در {d} سینی مساوی بچیند. در هر سینی چند کیک قرار می‌گیرد؟" },
    { en:"{n} books are shared equally across {d} shelves. How many books are on each shelf?",
      ar:"يتم توزيع {n} كتابًا بالتساوي على {d} أرفف. كم كتابًا على كل رف؟",
      fa:"{n} کتاب به‌طور مساوی روی {d} قفسه چیده می‌شود. روی هر قفسه چند کتاب است؟" },
    { en:"A club has {n} players to split into {d} equal teams. How many players are in each team?",
      ar:"لدى النادي {n} لاعبًا لتقسيمهم إلى {d} فرق متساوية. كم لاعبًا في كل فريق؟",
      fa:"یک باشگاه {n} بازیکن دارد تا به {d} تیم مساوی تقسیم کند. در هر تیم چند بازیکن است؟" },
    { en:"{n} eggs are packed into {d} equal boxes. How many eggs are in each box?",
      ar:"يتم تعبئة {n} بيضة في {d} علب متساوية. كم بيضة في كل علبة؟",
      fa:"{n} تخم‌مرغ در {d} جعبهٔ مساوی بسته‌بندی می‌شود. در هر جعبه چند تخم‌مرغ است؟" }
  ];

  const LEVEL_LABEL = {
    sweet:"Sweet", mild:"Mild", medium:"Medium", spicy:"Spicy", mixed:"Mixed — sweet to spicy"
  };
  const ORDER = ["sweet","mild","medium","spicy"];

  /* ==================================================================
     NUMBERS
     ================================================================== */
  const randInt = (lo,hi) => lo + Math.floor(Math.random()*(hi-lo+1));
  const pick = a => a[Math.floor(Math.random()*a.length)];

  function allowedDivisors(){
    return Array.from(document.querySelectorAll(".divChip"))
      .filter(c => c.getAttribute("aria-pressed") === "true")
      .map(c => parseInt(c.dataset.d, 10));
  }

  /* The chunking the answer key shows: place value, biggest first.
     43 becomes 40 then 3, which is exactly the digits a student will later
     write above a division bracket — that is the whole point of the ladder. */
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

  function makeNumbers(level, wantRemainder, divisors){
    const pool = (level === "sweet") ? divisors.filter(d => d <= 5) : divisors;
    const ds = pool.length ? pool : divisors;
    for(let t=0;t<80;t++){
      const d = pick(ds);
      let q;
      if(level === "sweet")       q = randInt(Math.max(3, Math.ceil(20/d)), Math.max(4, Math.floor(99/d)));
      else if(level === "mild")   q = randInt(Math.max(3, Math.ceil(20/d)), Math.max(4, Math.floor(99/d)));
      else if(level === "medium") q = randInt(Math.ceil(100/d), Math.floor(400/d));
      else                        q = randInt(Math.max(Math.ceil(400/d), Math.min(100, Math.floor(999/d))), Math.floor(999/d));
      if(q < 2) continue;
      const r = wantRemainder ? randInt(1, d-1) : 0;
      if(wantRemainder && d < 2) continue;
      const dividend = d*q + r;
      if(dividend < 20 || dividend > 999) continue;
      return { dividend, divisor:d, quotient:q, rem:r, chunks:chunksOf(q) };
    }
    return { dividend:84, divisor:6, quotient:14, rem:0, chunks:[10,4] };
  }

  function makeQ(kind, level, divisors){
    /* Only the remainder section has remainders. Sprinkling them through the
       others was tried and it contradicts the section's own heading — "share it
       out" with an r-box on the end is a different question. */
    const n = makeNumbers(level === "mixed" ? "mild" : level, kind === "rem", divisors);
    const q = Object.assign({ kind, level }, n);
    if(kind === "word"){
      q.word = pick(WORDS);
      q.rem = 0; q.dividend = q.divisor * q.quotient;
    }
    return q;
  }

  /* ==================================================================
     DRAWING
     ================================================================== */
  function bubblesSVG(d){
    const rows = PACK[d] || [d];
    const per = Math.max.apply(null, rows);
    const R = 50, GAP = 20;
    const W = per*2*R + (per-1)*GAP;
    const H = rows.length*2*R + (rows.length-1)*GAP;
    let body = "";
    let y = R;
    rows.forEach(n => {
      const rowW = n*2*R + (n-1)*GAP;
      let x = (W - rowW)/2 + R;
      for(let k=0;k<n;k++){
        body += '<circle class="bub" cx="' + x + '" cy="' + y + '" r="' + (R-2) + '"/>';
        x += 2*R + GAP;
      }
      y += 2*R + GAP;
    });
    return '<div class="bubWrap"><svg style="--per:' + per + '" viewBox="0 0 ' + W + ' ' + H
         + '" role="img" aria-label="' + d + ' groups">' + body + '</svg></div>';
  }

  function ladderHTML(q, rowsWanted){
    const rows = Math.max(2, rowsWanted);
    let body = "";
    for(let i=0;i<rows;i++){
      body += '<tr><td></td><td class="mid">' + q.divisor + ' × &nbsp;&nbsp;&nbsp; =</td><td class="r"></td></tr>';
    }
    return '<table class="lad"><thead><tr>'
         + '<th>' + TR1(WS.inEach) + '</th>'
         + '<th>' + TR1(WS.shares) + '</th>'
         + '<th class="r">' + TR1(WS.left) + '</th>'
         + '</tr></thead><tbody>' + body + '</tbody></table>';
  }

  function sentenceHTML(q){
    return '<div class="qSentence"><span>' + q.dividend + '</span><span>÷</span><span>' + q.divisor
         + '</span><span>=</span><span class="blank"></span>'
         + (q.rem ? '<span style="font-size:.72em">r</span><span class="blank" style="min-width:28px"></span>' : '')
         + '</div>';
  }

  function drawBoxHTML(d){
    /* Room to draw the groups themselves. The minimum comes from how the tool
       would have packed them, so a ÷9 question is never given less than three
       rows' worth; beyond that the box takes whatever the card has. */
    const rows = (PACK[d] || [d]).length;
    return '<div class="drawBox" style="min-height:' + (rows * 27 + 14) + 'mm"></div>';
  }

  function cardHTML(q, idx, opts){
    const wide = (q.divisor >= 7 && opts.cols >= 2) ? " wide" : "";
    const bubbles = opts.bubbles && q.kind !== "draw";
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
      body += '<div class="qSentence"><span>' + q.dividend + '</span><span>÷</span><span>' + q.divisor
            + '</span><span>=</span><span class="blank"></span></div>';
    }

    if(bubbles) body += bubblesSVG(q.divisor);
    if(q.kind === "draw") body += drawBoxHTML(q.divisor);
    if(opts.ladder) body += ladderHTML(q, q.chunks.length + 1);

    /* a question with no picture and no table would be a bare sentence */
    if(!bubbles && q.kind !== "draw" && !opts.ladder){
      body += '<div class="workBox"><span class="workHead">' + TR1(WS.working) + '</span>'
            + '<div style="height:30mm"></div></div>';
    }
    if(q.rem){
      body += '<div class="leftBox"><span>' + TR1(WS.leftOver) + '</span><span class="slot"></span></div>';
    }
    /* Cards in one grid row are as tall as the tallest, so the check line is
       pushed to the BOTTOM — the spare room then reads as space to write in
       rather than a hole in the middle of a question. On a draw-your-own card
       the box itself does the growing, so a second spacer would only fight it. */
    if(q.kind !== "draw") body += '<div class="qFill"></div>';
    if(opts.check){
      body += '<div class="qFoot"><span>' + TR1(WS.check) + '</span>'
            + '<span class="chk">' + q.divisor + ' × <span class="blank"></span>'
            + (q.rem ? ' + <span class="blank" style="min-width:24px"></span>' : '')
            + ' = ' + q.dividend + '</span></div>';
    }
    return '<div class="qCard dg' + wide + '">' + body + '</div>';
  }

  function keyCardHTML(q, idx){
    let run = 0, steps = [];
    q.chunks.forEach(c => {
      run += c * q.divisor;
      steps.push(c + " in each &rarr; " + q.divisor + " × " + c + " = " + (c*q.divisor)
                 + ", " + (q.dividend - run) + " left");
    });
    const ans = q.quotient + (q.rem ? " r " + q.rem : "");
    const sum = q.chunks.length > 1 ? (q.chunks.join(" + ") + " = " + q.quotient) : (q.quotient + " in each");
    const chk = q.divisor + " × " + q.quotient + (q.rem ? " + " + q.rem : "") + " = " + q.dividend;
    return '<div class="qCard dg' + ((q.divisor >= 7) ? " wide" : "") + '">'
      + '<div class="qTop"><span class="qNum ' + q.level + '">' + idx + '</span>'
      + '<span class="keyAns">' + q.dividend + ' ÷ ' + q.divisor + ' = ' + ans + '</span></div>'
      + '<div class="keyWhy">' + steps.join("; ")
      + (q.rem ? "; " + q.rem + " cannot be shared &mdash; not enough for one each" : "")
      + '.<br><b>' + sum + '</b>. Check: ' + chk + '.</div>'
      + '</div>';
  }

