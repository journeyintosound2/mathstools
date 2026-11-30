  const SITE = "https://www.millsmathstools.au";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
  const randInt = (lo,hi) => lo + Math.floor(Math.random()*(hi-lo+1));
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const gcd = (a,b) => b ? gcd(b, a%b) : a;

  /* ===================== units, names and contexts ===================== */
  const UNITS = {
    money:      { pre:"$", suf:"" },
    grams:      { pre:"",  suf:" g" },
    kilograms:  { pre:"",  suf:" kg" },
    metres:     { pre:"",  suf:" m" },
    centimetres:{ pre:"",  suf:" cm" },
    minutes:    { pre:"",  suf:" min" },
    litres:     { pre:"",  suf:" L" }
  };
  const fmt = (n,u) => UNITS[u].pre + Number(n).toLocaleString("en-AU") + UNITS[u].suf;

  const NAMES = [
    ["Jane","Bob"],["Amira","Liam"],["Mia","Noah"],["Zoe","Ethan"],["Ava","Lucas"],
    ["Chloe","Max"],["Sofia","Jack"],["Isla","Henry"],["Priya","Tom"],["Leila","Sam"]
  ];
  /* Contexts for Sections B and C: two people sharing something. */
  const SHARED = [
    { noun:"rent",             verb:"pays",    unit:"money" },
    { noun:"phone bill",       verb:"pays",    unit:"money" },
    { noun:"cost of a present",verb:"pays",    unit:"money" },
    { noun:"prize money",      verb:"gets",    unit:"money" },
    { noun:"pocket money",     verb:"gets",    unit:"money" },
    { noun:"sports fees",      verb:"pays",    unit:"money" },
    { noun:"trail mix",        verb:"gets",    unit:"grams" },
    { noun:"flour",            verb:"gets",    unit:"grams" },
    { noun:"rope",             verb:"gets",    unit:"metres" },
    { noun:"ribbon",           verb:"gets",    unit:"centimetres" },
    { noun:"juice",            verb:"gets",    unit:"litres" },
    { noun:"screen time",      verb:"gets",    unit:"minutes" }
  ];
  /* Section A shares a quantity, with no people in it. */
  const QUANTITY = [
    { thing:"AMT",           unit:"money" },
    { thing:"AMT of flour",  unit:"grams" },
    { thing:"AMT of rope",   unit:"metres" },
    { thing:"AMT of ribbon", unit:"centimetres" },
    { thing:"AMT of juice",  unit:"litres" },
    { thing:"AMT",           unit:"money" }
  ];

  /* Section E word problems. Each one names the two quantities, so the answer
     lines can be labelled with them, and each declares which TYPE it is —
     the sentence and the model have to agree. */
  const WORDS = [
    { type:"type1", unit:"grams", a:"flour", b:"sugar",
      text:"A biscuit mix uses flour and sugar in the ratio {L} : {R}. The mix weighs {T} altogether. How much of each is in it?" },
    { type:"type1", unit:"money", a:"Maya", b:"Sam",
      text:"Maya and Sam share a prize of {T} in the ratio {L} : {R}. How much does each of them get?" },
    { type:"type1", unit:"centimetres", a:"the first piece", b:"the second piece",
      text:"A ribbon {T} long is cut into two pieces in the ratio {L} : {R}. How long is each piece?" },
    { type:"type1", unit:"minutes", a:"reading", b:"maths",
      text:"{T} of homework is split between reading and maths in the ratio {L} : {R}. How long is spent on each?" },
    { type:"type2", unit:"money", a:"Ava", b:"Ben",
      text:"Ava and Ben share the cost of a present in the ratio {L} : {R}. Ava pays {K}. How much does Ben pay, and what does the present cost?" },
    { type:"type2", unit:"grams", a:"nuts", b:"raisins",
      text:"Nuts and raisins are mixed in the ratio {L} : {R}. There are {K} of nuts. How many grams of raisins are there, and how much mix is there altogether?" },
    { type:"type2", unit:"litres", a:"cordial", b:"water",
      text:"A drink mixes cordial and water in the ratio {L} : {R}. There is {K} of cordial. How much water is used, and how much drink is made?" },
    { type:"type3", unit:"money", a:"Tia", b:"Jonah",
      text:"Tia and Jonah share some money in the ratio {L} : {R}. Jonah gets {D} more than Tia. How much does each of them get?" },
    { type:"type3", unit:"metres", a:"the shorter rope", b:"the longer rope",
      text:"Two ropes are in the ratio {L} : {R}. The longer rope is {D} longer than the shorter one. How long is each rope?" },
    { type:"type3", unit:"minutes", a:"Kai", b:"Mila",
      text:"Kai and Mila share their screen time in the ratio {L} : {R}. Mila gets {D} more than Kai. How long does each of them get?" }
  ];

  const SECTIONS = {
    total: { letter:"A", head:"Share a total. Write what one part is worth in every box, then the two shares." },
    share: { letter:"B", head:"One share is known. Fill in the boxes, then find the other share and the total." },
    diff:  { letter:"C", head:"The difference is known. The dashed boxes are the difference. Find each share and the total." },
    draw:  { letter:"D", head:"Draw the bars yourself — one box for each part — then answer the question." },
    word:  { letter:"E", head:"Use it. Show your working." }
  };
  const KINDS = ["total","share","diff","draw","word"];
  const TOGGLE = { total:"kTotal", share:"kShare", diff:"kDiff", draw:"kDraw", word:"kWord" };
  const COUNT  = { total:"nTotal", share:"nShare", diff:"nDiff", draw:"nDraw", word:"nWord" };
  const DEFAULTS = { total:4, share:3, diff:3, draw:2, word:2 };

  const LEVEL_LABEL = {
    sweet:"Sweet", mild:"Mild", medium:"Medium", spicy:"Spicy", mixed:"Mixed — sweet to spicy"
  };
  const ORDER = ["sweet","mild","medium","spicy"];
  /* maxPart is what makes a level hard on paper as much as the numbers do:
     a 9 : 7 bar is sixteen boxes to count before any arithmetic starts. */
  const LEVELS = {
    sweet:  { maxPart:4,  per:[2,10], total:[20,120], moneyOnly:true },
    mild:   { maxPart:6,  per:[2,12], total:[30,200], moneyOnly:false },
    medium: { maxPart:8,  per:[2,20], total:[40,320], moneyOnly:false },
    spicy:  { maxPart:10, per:[3,25], total:[60,500], moneyOnly:false }
  };

  /* ==================================================================
     THE NUMBERS
     Ratios are in simplest form and never 1 : 1 (a picture of nothing to
     share), so every printed ratio is the one a student would be asked to
     work with, and every amount divides exactly.
     ================================================================== */
  function makeRatio(level, opt){
    const L = LEVELS[level];
    for(let t=0;t<300;t++){
      const a = randInt(1, L.maxPart), b = randInt(1, L.maxPart);
      if(a === b || gcd(a,b) !== 1) continue;
      if(opt && opt.minParts && a + b < opt.minParts) continue;
      if(opt && opt.bigRight && b <= a) continue;
      if(opt && opt.bigLeft && a <= b) continue;
      const per = randInt(L.per[0], L.per[1]);
      const total = (a+b)*per;
      if(total < L.total[0] || total > L.total[1]) continue;
      if(opt && opt.minDiffParts && Math.abs(a-b) < opt.minDiffParts) continue;
      return { L:a, R:b, per, lt:a*per, rt:b*per, total };
    }
    return { L:2, R:3, per:15, lt:30, rt:45, total:75 };
  }

  function unitFor(level, type){
    if($("unitSel").value === "money" || LEVELS[level].moneyOnly) return "money";
    return null;   // let the context choose
  }

  function makeQ(kind, level){
    const type = kind === "total" ? "type1"
               : kind === "share" ? "type2"
               : kind === "diff"  ? "type3"
               : pick(["type1","type2","type3"]);
    const moneyOnly = $("unitSel").value === "money" || LEVELS[level].moneyOnly;

    if(kind === "word"){
      const pool = WORDS.filter(w => !moneyOnly || w.unit === "money");
      const w = pick(pool.length ? pool : WORDS.filter(x => x.unit === "money"));
      const r = makeRatio(level, w.type === "type3" ? { bigRight:true } : null);
      const q = Object.assign({ kind, level, type:w.type, unit:moneyOnly ? "money" : w.unit, word:w,
                                labA:w.a, labB:w.b }, r);
      return finish(q);
    }

    const r = makeRatio(level, null);
    const q = Object.assign({ kind, level, type }, r);
    if(type === "type1"){
      const pool = moneyOnly ? QUANTITY.filter(c => c.unit === "money") : QUANTITY;
      const c = pick(pool);
      q.unit = c.unit; q.thing = c.thing;
      q.labA = q.L + (q.L === 1 ? " part" : " parts");
      q.labB = q.R + (q.R === 1 ? " part" : " parts");
    } else {
      const pool = moneyOnly ? SHARED.filter(c => c.unit === "money") : SHARED;
      const c = pick(pool);
      const nm = pick(NAMES);
      q.unit = c.unit; q.noun = c.noun; q.verb = c.verb;
      q.labA = nm[0]; q.labB = nm[1];
    }
    return finish(q);
  }

  /* Everything the page prints — the given amount, the labels, the answers —
     is derived here once, so the question, the drawing and the key can never
     disagree with each other. */
  function finish(q){
    if(q.type === "type2"){
      q.known = (q.kind === "word") ? "L" : (Math.random() < .5 ? "L" : "R");
      q.knownAmt = q.known === "L" ? q.lt : q.rt;
    }
    if(q.type === "type3"){
      q.big = q.lt > q.rt ? "L" : "R";
      q.small = q.big === "L" ? "R" : "L";
      q.d = Math.abs(q.L - q.R);
      q.diff = q.d * q.per;
    }
    q.given = q.type === "type1" ? q.total : q.type === "type2" ? q.knownAmt : q.diff;
    q.givenParts = q.type === "type1" ? (q.L + q.R)
                 : q.type === "type2" ? (q.known === "L" ? q.L : q.R)
                 : q.d;
    return q;
  }

  const labOf = (q,s) => s === "L" ? q.labA : q.labB;
  const amtOf = (q,s) => s === "L" ? q.lt : q.rt;
  const partsOf = (q,s) => s === "L" ? q.L : q.R;

  /* ==================================================================
     THE QUESTION, IN WORDS
     ================================================================== */
  function ratioText(q){ return '<span class="r">' + q.L + ' : ' + q.R + '</span>'; }

  function questionHTML(q){
    const r = ratioText(q);
    if(q.kind === "word"){
      return esc(q.word.text)
        .replace("{L} : {R}", '<span class="r">' + q.L + ' : ' + q.R + '</span>')
        .replace("{L}", q.L).replace("{R}", q.R)
        .replace("{T}", '<span class="r">' + fmt(q.total,q.unit) + '</span>')
        .replace("{K}", '<span class="r">' + fmt(q.knownAmt || 0,q.unit) + '</span>')
        .replace("{D}", '<span class="r">' + fmt(q.diff || 0,q.unit) + '</span>');
    }
    if(q.type === "type1"){
      const thing = q.thing.replace("AMT", fmt(q.total,q.unit));
      return "Share " + '<span class="r">' + esc(thing) + '</span>' + " in the ratio " + r + ".";
    }
    const head = esc(q.labA) + " and " + esc(q.labB) + " share the " + esc(q.noun) + " in the ratio " + r;
    if(q.type === "type2"){
      return head + ", and " + esc(labOf(q,q.known)) + " " + q.verb + " "
           + '<span class="r">' + fmt(q.knownAmt,q.unit) + '</span>' + ".";
    }
    return head + ", and " + esc(labOf(q,q.big)) + " " + q.verb + " "
         + '<span class="r">' + fmt(q.diff,q.unit) + '</span>' + " more than " + esc(labOf(q,q.small)) + ".";
  }

  /* ==================================================================
     THE MODEL, DRAWN
     One SVG per question, in millimetres, so a box is a known size on
     paper rather than whatever the column happens to leave.
     ================================================================== */
  const BOX_MIN = 9, BOX_MAX = 13, BOX_H = 9.5, GAPX = 1.1, ROWGAP = 2.2;
  const STROKE = .45;

  /* How wide a question needs to be, for a box the student can write in. */
  function modelNeeds(q, boxW){
    const n = Math.max(q.L, q.R);
    return labelWidth(q) + n*boxW + (n-1)*GAPX + rightWidth(q, boxW);
  }
  function labelWidth(q){
    const s = Math.max(String(q.labA).length, String(q.labB).length);
    return Math.min(26, 6 + s*1.9);
  }
  function rightWidth(q, boxW){
    /* Type 1's total is braced at the right of both bars; the other two put
       their amount above or below the bars, so they need no right column. */
    if(q.type !== "type1") return 2;
    return 5 + String(fmt(q.total,q.unit)).length * 2.1;
  }

  function modelSVG(q, widthMM, key){
    const n = Math.max(q.L, q.R);
    const lab = labelWidth(q);
    /* Fit the boxes to the room this card actually has, between the two
       sizes a box may be. */
    let boxW = (widthMM - lab - rightWidth(q, BOX_MAX) - (n-1)*GAPX) / n;
    boxW = Math.max(BOX_MIN, Math.min(BOX_MAX, boxW));
    const right = rightWidth(q, boxW);

    const topBr = (q.type === "type2" && q.known === "L") || (q.type === "type3" && q.small === "L");
    const botBr = (q.type === "type2" && q.known === "R") || (q.type === "type3" && q.small === "R");
    const BRH = 7.6;                       /* bracket + its label */
    const top = topBr ? BRH : 0.6;
    const W = lab + n*boxW + (n-1)*GAPX + right;
    const H = top + 2*BOX_H + ROWGAP + (botBr ? BRH : 0.6);

    const x0 = lab;
    const rowY = s => top + (s === "L" ? 0 : BOX_H + ROWGAP);
    const bx = i => x0 + i*(boxW + GAPX);
    let g = "";

    ["L","R"].forEach(s => {
      const y = rowY(s), parts = partsOf(q,s);
      const upTo = (q.type === "type3" && s === q.small) ? n : parts;
      g += '<text class="mLab" x="' + (lab - 2.4) + '" y="' + (y + BOX_H/2 + 1.3)
         + '" text-anchor="end" font-size="3.5">' + esc(labOf(q,s)) + '</text>';
      for(let i=0;i<upTo;i++){
        const isGap = i >= parts;
        g += '<rect class="mBox' + (isGap ? " gap" : "") + '" x="' + bx(i).toFixed(2) + '" y="' + y.toFixed(2)
           + '" width="' + boxW.toFixed(2) + '" height="' + BOX_H + '" rx="1"/>';
        if(key){
          g += '<text class="mAmt mKey" x="' + (bx(i) + boxW/2).toFixed(2) + '" y="' + (y + BOX_H/2 + 1.6)
             + '" text-anchor="middle" font-size="4.2">' + q.per + '</text>';
        }
      }
    });

    /* the amount from the question, on the part of the model it measures */
    if(q.type === "type1"){
      const bx0 = x0 + n*boxW + (n-1)*GAPX, y1 = top, y2 = top + 2*BOX_H + ROWGAP;
      g += '<path class="mLine" d="M' + (bx0 + 2.6) + ' ' + y1 + ' H' + (bx0 + 0.9)
         + ' V' + y2 + ' H' + (bx0 + 2.6) + '"/>'
         + '<path class="mLine" d="M' + (bx0 + 0.9) + ' ' + ((y1+y2)/2) + ' H' + (bx0 + 2.9) + '"/>'
         + '<text class="mAmt" x="' + (bx0 + 3.6) + '" y="' + ((y1+y2)/2 + 1.6) + '" font-size="4.3">'
         + esc(fmt(q.total,q.unit)) + '</text>';
    } else {
      const side = q.type === "type2" ? q.known : q.small;
      const from = q.type === "type2" ? 0 : partsOf(q,q.small);
      const to   = q.type === "type2" ? partsOf(q,q.known) : n;
      const xA = bx(from), xB = bx(to-1) + boxW;
      const above = side === "L";
      const yBar = above ? (top - 2.2) : (rowY("R") + BOX_H + 2.2);
      const tick = above ? -1 : 1;
      g += '<path class="mLine" d="M' + xA.toFixed(2) + ' ' + (yBar - tick*1.6).toFixed(2)
         + ' V' + yBar.toFixed(2) + ' H' + xB.toFixed(2) + ' V' + (yBar - tick*1.6).toFixed(2) + '"/>'
         + '<path class="mLine" d="M' + ((xA+xB)/2).toFixed(2) + ' ' + yBar.toFixed(2)
         + ' V' + (yBar + tick*1.4).toFixed(2) + '"/>'
         + '<text class="mAmt" x="' + ((xA+xB)/2).toFixed(2) + '" y="'
         + (above ? (yBar + tick*1.4 - 0.9) : (yBar + tick*1.4 + 3.4)).toFixed(2)
         + '" text-anchor="middle" font-size="4.3">' + esc(fmt(q.given,q.unit)) + '</text>';
    }

    return '<div class="modelWrap" style="--mw:' + W.toFixed(1) + 'mm">'
         + '<svg viewBox="0 0 ' + W.toFixed(2) + ' ' + H.toFixed(2) + '" role="img" aria-label="bar model">'
         + g + '</svg></div>';
  }

  /* ==================================================================
     A QUESTION CARD
     ================================================================== */
  function answerSlots(q){
    if(q.type === "type1") return [
      { lab:q.labA }, { lab:q.labB }
    ];
    if(q.type === "type2") return [
      { lab:labOf(q, q.known === "L" ? "R" : "L") }, { lab:"Total" }
    ];
    return [ { lab:q.labA }, { lab:q.labB }, { lab:"Total" } ];
  }
  function answerValues(q){
    if(q.type === "type1") return [q.lt, q.rt];
    if(q.type === "type2") return [q.known === "L" ? q.rt : q.lt, q.total];
    return [q.lt, q.rt, q.total];
  }

  function ansRowHTML(q){
    return '<div class="ansRow">' + answerSlots(q).map(s =>
      '<span class="slot">' + esc(s.lab) + ' = <span class="blank"></span></span>').join("") + '</div>';
  }
  function onePartHTML(){
    return '<div class="onePart"><span>One part =</span><span class="blank"></span></div>';
  }
  function checkHTML(q){
    return '<div class="qFoot"><span>Check</span><span class="chk">'
         + q.givenParts + ' &times; <span class="blank sm"></span> = ' + esc(fmt(q.given,q.unit))
         + '</span></div>';
  }

  function cardHTML(q, idx, opts){
    const bars = opts.bars && q.kind !== "draw" && q.kind !== "word";
    let body = '<div class="qTop"><span class="qNum ' + q.level + '">' + idx + '</span>'
             + '<span class="qText">' + questionHTML(q) + '</span></div>';

    if(bars) body += modelSVG(q, opts.cardMM(q), false);
    if(q.kind === "draw") body += '<div class="drawBox" style="min-height:' + drawHeight(q) + 'mm"></div>';
    if(q.kind === "word" || (!bars && q.kind !== "draw")){
      body += '<div class="workBox"><span class="workHead">Working</span><div style="height:'
            + (q.kind === "word" ? 26 : 20) + 'mm"></div></div>';
    }
    if(opts.onePart) body += onePartHTML();
    if(q.kind !== "draw") body += '<div class="qFill"></div>';
    body += ansRowHTML(q);
    if(opts.check) body += checkHTML(q);
    return '<div class="qCard' + spanClass(q, opts) + '">' + body + '</div>';
  }

  /* The drawing space is at least as tall as the bars would have been, so a
     9 : 7 question is never given less room to draw in than a 2 : 3 one. */
  function drawHeight(q){ return 24; }

  function keyCardHTML(q, idx, opts){
    const vals = answerValues(q), slots = answerSlots(q);
    const line = slots.map((s,i) => esc(s.lab) + " = " + fmt(vals[i], q.unit)).join(" · ");
    const step = q.givenParts === 1
      ? "one part = " + fmt(q.per,q.unit)
      : fmt(q.given,q.unit) + " ÷ " + q.givenParts + " = " + fmt(q.per,q.unit);
    const where = q.type === "type1"
      ? q.L + " + " + q.R + " = " + (q.L+q.R) + " parts is the whole " + fmt(q.total,q.unit)
      : q.type === "type2"
        ? esc(labOf(q,q.known)) + "'s " + q.givenParts + (q.givenParts === 1 ? " part is " : " parts are ") + fmt(q.knownAmt,q.unit)
        : Math.max(q.L,q.R) + " − " + Math.min(q.L,q.R) + " = " + q.d + (q.d === 1 ? " part is the " : " parts are the ") + fmt(q.diff,q.unit) + " difference";
    const mult = esc(q.labA) + ": " + q.L + " × " + fmt(q.per,q.unit) + " = " + fmt(q.lt,q.unit)
               + ", " + esc(q.labB) + ": " + q.R + " × " + fmt(q.per,q.unit) + " = " + fmt(q.rt,q.unit);
    const check = fmt(q.lt,q.unit) + " + " + fmt(q.rt,q.unit) + " = " + fmt(q.total,q.unit);
    return '<div class="qCard' + spanClass(q, opts) + '">'
      + '<div class="qTop"><span class="qNum ' + q.level + '">' + idx + '</span>'
      + '<span class="keyAns">One part = ' + esc(fmt(q.per,q.unit)) + '<br>' + line + '</span></div>'
      + (opts.bars && q.kind !== "word" ? modelSVG(q, opts.cardMM(q), true) : "")
      + '<div class="keyWhy">' + where + ', so ' + step + '. ' + mult + '. Check: ' + check + '.</div>'
      + '</div>';
  }

  /* ==================================================================
     HOW WIDE A CARD IS
     A question is printed across as many columns as its bars need for a
     box a student can write in — the alternative is a 9 : 7 ratio drawn
     at 5mm a box, which nobody can write a number inside.
     ================================================================== */
  const A4_CONTENT_PX = (() => {
    const p = document.createElement("div");
    p.style.cssText = "position:absolute;left:-10000px;top:0;height:281mm;";
    document.body.appendChild(p);
    const h = p.getBoundingClientRect().height;
    p.remove();
    return h;
  })();
  const MM = (() => {
    const p = document.createElement("div");
    p.style.cssText = "position:absolute;left:-10000px;top:0;width:100mm;";
    document.body.appendChild(p);
    const w = p.getBoundingClientRect().width / 100;
    p.remove();
    return w;
  })();
  const SHEET_MM = 210 - 14 - 7;          /* page width − print margins − sheet padding */
  const COLS = { roomy:2, normal:3, tight:4 };
  const GUTTER_MM = 9 / MM;

  function colWidthMM(cols, span){
    const c = (SHEET_MM - (cols-1)*GUTTER_MM) / cols;
    return c*span + (span-1)*GUTTER_MM - 5;   /* − card padding */
  }
  function spanFor(q, opts){
    if(!opts.bars || q.kind === "draw" || q.kind === "word") return 1;
    for(let s=1; s<=opts.cols; s++){
      if(modelNeeds(q, BOX_MIN) <= colWidthMM(opts.cols, s)) return s;
    }
    return opts.cols;
  }
  function spanClass(q, opts){
    const s = spanFor(q, opts);
    return s > 1 ? " span" + s : "";
  }

