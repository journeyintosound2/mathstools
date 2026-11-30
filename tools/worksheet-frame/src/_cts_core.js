  const SITE = "https://www.millsmathstools.au";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
  const MINUS = "−";                       // a hyphen is not a minus sign

  /* ===================== MATHS ITALICS =====================
     Word's equation editor does not slant an upright face — it draws
     variables from Cambria Math's own italic alphabet, which lives in
     Unicode's Mathematical Alphanumeric Symbols block. Use those real glyphs
     where the font has them, and fall back to a synthesised italic where it
     does not, so a school machine without a maths font never prints tofu.
     Same decision, same code, as the teaching tool.                        */
  function mathItalic(str){
    let out = "";
    for(const ch of String(str)){
      const c = ch.codePointAt(0);
      if(ch === "h") out += "ℎ";
      else if(c >= 97 && c <= 122) out += String.fromCodePoint(0x1D44E + c - 97);
      else if(c >= 65 && c <=  90) out += String.fromCodePoint(0x1D434 + c - 65);
      else out += ch;
    }
    return out;
  }
  let MATH_ALPHA = false;
  function detectMathAlpha(){
    try{
      const p = document.createElement("span");
      p.className = "probe";
      document.body.appendChild(p);
      p.textContent = "\u{1D465}\u{1D44E}\u{1D44F}\u{1D450}";
      const real = p.getBoundingClientRect().width;
      p.textContent = "";
      const gone = p.getBoundingClientRect().width;
      p.remove();
      return real > 0 && gone > 0 && Math.abs(real - gone) > 1;
    }catch(_){ return false; }
  }
  // a variable, set the way an equation editor sets it
  const IT = t => MATH_ALPHA ? '<span class="mi">' + mathItalic(t) + '</span>' : '<i>' + t + '</i>';
  const X   = () => IT("x");
  const SQ  = "<sup>2</sup>";

  // every <bdi> on this page holds algebra, so set its letters the way the
  // rest of the page sets them (entities are parked first so &sup2; survives)
  function mathify(html){
    return String(html).replace(/<bdi>([\s\S]*?)<\/bdi>/g, function(m, inner){
      const ents = [];
      let t = inner.replace(/&[a-zA-Z][a-zA-Z0-9]*;|&#\d+;/g, e => { ents.push(e); return "\u0001" + (ents.length - 1) + "\u0001"; });
      t = t.replace(/[A-Za-z]+/g, w => IT(w));
      t = t.replace(/\u0001(\d+)\u0001/g, (mm, i) => ents[+i]);
      return "<bdi>" + t + "</bdi>";
    });
  }

  /* ===================== EXACT ARITHMETIC =====================
     Everything on the paper is exact. No answer is ever a rounded decimal:
     halves and quarters print as real stacked fractions, and irrational
     roots stay under a vinculum.                                          */
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a || 1; }
  function fr(n, d){
    if(d < 0){ n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    return { n:n / g, d:d / g };
  }
  const isInt = f => f.d === 1;
  const num = n => (n < 0 ? MINUS : "") + Math.abs(n);
  function fracHTML(n, d){
    return '<span class="frac"><span class="fn">' + n + '</span><span class="fd">' + d + '</span></span>';
  }
  // a fraction, with the sign kept OUTSIDE the bar where it belongs
  function frHTML(f){
    if(isInt(f)) return num(f.n);
    return (f.n < 0 ? MINUS : "") + fracHTML(Math.abs(f.n), f.d);
  }
  const frAbsHTML = f => isInt(f) ? String(Math.abs(f.n)) : fracHTML(Math.abs(f.n), f.d);
  const frTxt = f => isInt(f) ? String(f.n) : f.n + "/" + f.d;

  // √D = k√m, with every square factor pulled out
  function simpSurd(D){
    let k = 1, m = D;
    for(let i = 2; i * i <= m; i++){ while(m % (i * i) === 0){ m /= i * i; k *= i; } }
    return { k:k, m:m };
  }
  function radHTML(inner){
    return '<span class="rad">'
      + '<svg class="rsvg" viewBox="0 0 10 22" preserveAspectRatio="none" aria-hidden="true">'
      +   '<path d="M0.7 13 L3.3 13 L5.8 20.4 L9.6 0.8" fill="none" stroke="currentColor" '
      +   'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />'
      + '</svg><span class="rc">' + inner + '</span></span>';
  }

  /* ===================== THE QUADRATIC =====================
     One shape everywhere: { a, b, c } meaning ax² + bx + c.               */
  function termX(k){                                   // never writes a 1 in front of x
    const a = Math.abs(k);
    return (a === 1 ? "" : String(a)) + X();
  }
  function quadHTML(a, b, c, withY){
    let s = (a === 1 ? "" : String(a)) + X() + SQ;
    if(b !== 0) s += " " + (b < 0 ? MINUS : "+") + " " + termX(b);
    if(c !== 0) s += " " + (c < 0 ? MINUS : "+") + " " + Math.abs(c);
    return (withY ? IT("y") + " = " : "") + s;
  }
  const quadTxt = (a, b, c) =>
    (a === 1 ? "" : a) + "x^2" + (b ? (b < 0 ? " - " : " + ") + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "x" : "")
    + (c ? (c < 0 ? " - " : " + ") + Math.abs(c) : "");

  // ax² + bx + c = a(x + p)² + q, exactly
  const pOf = (a, b) => fr(b, 2 * a);
  const qOf = (a, b, c) => fr(4 * a * c - b * b, 4 * a);

  function bracketHTML(a, b){
    const p = pOf(a, b);
    return '(' + X() + " " + (p.n < 0 ? MINUS : "+") + " " + frAbsHTML(p) + ')' + SQ;
  }
  function csHTML(a, b, c){
    const q = qOf(a, b, c);
    let s = (a === 1 ? "" : String(a)) + bracketHTML(a, b);
    if(q.n !== 0) s += " " + (q.n < 0 ? MINUS : "+") + " " + frAbsHTML(q);
    return s;
  }

  /* the solutions of ax² + bx + c = 0, exactly */
  function rootsOf(a, b, c){
    const D = b * b - 4 * a * c;
    if(D < 0) return { none:true, D:D };
    const s = Math.round(Math.sqrt(D));
    if(s * s === D) return { rational:true, D:D, r:[fr(-b + s, 2 * a), fr(-b - s, 2 * a)] };
    const sq = simpSurd(D);
    const g = gcd(gcd(Math.abs(b), sq.k), Math.abs(2 * a));
    return { surd:true, D:D, nb:-b / g, k:sq.k / g, m:sq.m, den:(2 * a) / g };
  }
  function rootsHTML(a, b, c){
    const R = rootsOf(a, b, c);
    if(R.none) return "no real solutions";
    if(R.rational){
      const [r1, r2] = R.r;
      if(frTxt(r1) === frTxt(r2)) return X() + " = " + frHTML(r1) + " (twice)";
      return X() + " = " + frHTML(r1) + " &nbsp;or&nbsp; " + X() + " = " + frHTML(r2);
    }
    const rad = radHTML(String(R.m));
    const kk = R.k === 1 ? "" : String(R.k);
    if(R.den === 1) return X() + " = " + num(R.nb) + " &plusmn; " + kk + rad;
    return X() + " = " + fracHTML(num(R.nb) + " &plusmn; " + kk + rad, String(R.den));
  }
  // the line before the answer: (x + p)² = D/4a²
  function squareStepHTML(a, b, c){
    return bracketHTML(a, b) + " = " + frHTML(fr(b * b - 4 * a * c, 4 * a * a));
  }

  /* ===================== worksheet language (EN / Arabic / Farsi) ===================== */
  let LANG = "en";
  try{ LANG = localStorage.getItem("mmt-cts-ws-lang") || "en"; }catch(_){ }
  function TR(o){
    if(o == null) return "";
    if(typeof o === "string") o = { en:o };
    if(LANG === "en" || !o[LANG]) return o.en || "";
    return '<span class="tl" dir="rtl" lang="' + LANG + '">' + o[LANG] + '</span>'
         + '<span class="el">' + (o.en || "") + '</span>';
  }

  const WS = {
    name:{ en:"Name", ar:"الاسم", fa:"نام" },
    date:{ en:"Date", ar:"التاريخ", fa:"تاریخ" },
    model:{ en:"Label the area model. Fill every box, then complete the statement underneath.",
      ar:"سمِّ نموذج المساحة. املأ كل مربع، ثم أكمل العبارة أسفله.",
      fa:"مدل مساحت را برچسب بزن. هر کادر را پر کن، سپس عبارت زیر آن را کامل کن." },
    gap:{ en:"Fill the two boxes so that each statement is true.",
      ar:"املأ المربعين ليصبح كل بيان صحيحًا.",
      fa:"دو کادر را پر کن تا هر گزاره درست شود." },
    form:{ en:"Write each expression in completed square form.",
      ar:"اكتب كل عبارة على صورة المربع الكامل.",
      fa:"هر عبارت را به صورت مربع کامل بنویس." },
    solve:{ en:"Solve each equation by completing the square. Leave any surds exact.",
      ar:"حل كل معادلة بإكمال المربع. اترك الجذور بصورتها الدقيقة.",
      fa:"هر معادله را با کامل کردن مربع حل کن. رادیکال‌ها را دقیق بگذار." },
    use:{ en:"Use completing the square to answer each question.",
      ar:"استخدم إكمال المربع للإجابة عن كل سؤال.",
      fa:"برای پاسخ به هر پرسش از کامل کردن مربع استفاده کن." },
    cont:{ en:"continued", ar:"تابع", fa:"ادامه" },
    think:{ en:"Something to argue with", ar:"شيء تناقشه", fa:"چیزی برای بحث" },
    method:{ en:"Remember", ar:"تذكَّر", fa:"به یاد داشته باش" }
  };

  /* ===================== QUESTION MAKERS ===================== */
  const ORDER = ["sweet", "mild", "medium", "spicy"];
  const rInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const coin = () => Math.random() < 0.5;
  const isSquare = n => { const s = Math.round(Math.sqrt(n)); return s * s === n; };

  /* A. the area model. b is ALWAYS even, because half of an odd number is a
     length nobody can draw sensibly on a schematic. The ladder is the SIGN:
     the negative model is the one that teaches something, so it is where the
     harder levels live. */
  function makeModelQ(lv){
    const b = lv === "sweet"  ?  2 * rInt(2, 6)
            : lv === "mild"   ?  2 * rInt(6, 12)
            : lv === "medium" ? -2 * rInt(2, 7)
            :                   -2 * rInt(7, 15);
    return { kind:"model", level:lv, a:1, b:b, c:0 };
  }

  /* B. x² + bx + ☐ = (x + ☐)². Monic on purpose — this section is the
     identity and nothing else. Odd b is the step up, because half of it is a
     fraction and the corner is a quarter. */
  function makeGapQ(lv){
    const b = lv === "sweet"  ? 2 * rInt(1, 8)
            : lv === "mild"   ? (coin() ? 1 : -1) * 2 * rInt(2, 12)
            : lv === "medium" ? (coin() ? 1 : -1) * (2 * rInt(1, 7) + 1)
            :                   (coin() ? 1 : -1) * (2 * rInt(6, 15) + 1);
    return { kind:"gap", level:lv, a:1, b:b, c:0 };
  }

  /* C. write ax² + bx + c in completed square form. */
  function makeFormQ(lv, scope){
    let a = 1, b, c;
    if(lv === "sweet"){ b = 2 * rInt(1, 7); c = rInt(1, 12); }
    else if(lv === "mild"){ b = (coin() ? 1 : -1) * 2 * rInt(2, 10); c = (coin() ? 1 : -1) * rInt(1, 30); }
    else if(lv === "medium"){ b = (coin() ? 1 : -1) * (2 * rInt(1, 7) + 1); c = (coin() ? 1 : -1) * rInt(1, 20); }
    else if(scope === "any"){
      // a is taken out first, so keep b a multiple of a — the challenge is the
      // factor, not an unreadable sixth
      a = pick([2, 2, 3, 4]);
      b = a * (coin() ? 1 : -1) * 2 * rInt(1, 5);
      c = (coin() ? 1 : -1) * rInt(1, 25);
    } else { b = (coin() ? 1 : -1) * (2 * rInt(8, 16) + 1); c = (coin() ? 1 : -1) * rInt(10, 60); }
    return { kind:"form", level:lv, a:a, b:b, c:c };
  }

  /* D. solve ax² + bx + c = 0. Every generated equation has real solutions —
     the discriminant is chosen, not hoped for. */
  function makeSolveQ(lv, scope){
    if(lv === "sweet" || lv === "mild"){
      // pick the ROOTS, so the answer is always exact and always integers
      const hi = lv === "sweet" ? 7 : 12;
      for(let t = 0; t < 60; t++){
        let r1 = rInt(-hi, hi), r2 = rInt(-hi, hi);
        if(r1 === r2) continue;
        if(((r1 + r2) % 2 + 2) % 2 !== 0) continue;               // keeps b even
        if(lv === "sweet" && (r1 + r2) > 0) { const t2 = r1; r1 = -t2; }
        const b = -(r1 + r2), c = r1 * r2;
        if(b === 0 || c === 0 || Math.abs(b) > 2 * hi || Math.abs(c) > 150) continue;
        return { kind:"solve", level:lv, a:1, b:b, c:c };
      }
      return { kind:"solve", level:lv, a:1, b:6, c:-7 };
    }
    if(lv === "medium"){
      // b even, and c set so the surd survives: x = −p ± √m
      for(let t = 0; t < 60; t++){
        const p = (coin() ? 1 : -1) * rInt(1, 9), m = rInt(2, 30);
        if(isSquare(m)) continue;
        return { kind:"solve", level:lv, a:1, b:2 * p, c:p * p - m };
      }
    }
    if(scope === "any"){
      for(let t = 0; t < 80; t++){
        const a = pick([2, 3]), b = a * (coin() ? 1 : -1) * 2 * rInt(1, 5), c = (coin() ? 1 : -1) * rInt(1, 12);
        const D = b * b - 4 * a * c;
        if(D <= 0) continue;
        return { kind:"solve", level:"spicy", a:a, b:b, c:c };
      }
    }
    // monic and spicy: odd b, so the answer is a fraction or a surd over 2
    for(let t = 0; t < 80; t++){
      const b = (coin() ? 1 : -1) * (2 * rInt(1, 8) + 1), c = (coin() ? 1 : -1) * rInt(1, 20);
      const D = b * b - 4 * c;
      if(D <= 0 || isSquare(D)) continue;
      return { kind:"solve", level:"spicy", a:1, b:b, c:c };
    }
    return { kind:"solve", level:"spicy", a:1, b:5, c:1 };
  }

  /* E. use it. Three things completing the square is actually FOR. */
  const USE = [
    { id:"vertex", needPos:false,
      q:{ en:"The parabola <bdi>{1}</bdi>. Write <bdi>y</bdi> in completed square form, then write down the coordinates of its minimum point.",
          ar:"القطع المكافئ <bdi>{1}</bdi>. اكتب <bdi>y</bdi> على صورة المربع الكامل، ثم اكتب إحداثيّي نقطة الصغرى.",
          fa:"سهمی <bdi>{1}</bdi>. <bdi>y</bdi> را به صورت مربع کامل بنویس، سپس مختصات نقطهٔ کمینه را بنویس." } },
    { id:"least", needPos:false,
      q:{ en:"What is the smallest value <bdi>{2}</bdi> can take, and which value of <bdi>x</bdi> gives it?",
          ar:"ما أصغر قيمة يمكن أن تأخذها <bdi>{2}</bdi>؟ وأي قيمة لـ <bdi>x</bdi> تعطيها؟",
          fa:"کمترین مقداری که <bdi>{2}</bdi> می‌تواند بگیرد چقدر است و کدام مقدار <bdi>x</bdi> آن را می‌دهد؟" } },
    { id:"positive", needPos:true,
      q:{ en:"Show that <bdi>{2}</bdi> is positive for every value of <bdi>x</bdi>.",
          ar:"بيّن أن <bdi>{2}</bdi> موجبة لكل قيمة لـ <bdi>x</bdi>.",
          fa:"نشان بده که <bdi>{2}</bdi> برای هر مقدار <bdi>x</bdi> مثبت است." } }
  ];

  function makeUseQ(lv, scope, forceId){
    const tpl = forceId ? USE.find(u => u.id === forceId) : pick(USE);
    let a = 1, b, c;
    if(lv === "spicy" && scope === "any"){ a = pick([2, 3]); b = a * 2 * (coin() ? 1 : -1) * rInt(1, 4); }
    else if(lv === "medium" || lv === "spicy") b = (coin() ? 1 : -1) * (2 * rInt(1, 6) + 1);
    else b = (coin() ? 1 : -1) * 2 * rInt(1, lv === "sweet" ? 5 : 9);
    if(tpl.needPos){
      // q must be strictly positive, so build c from the square upwards
      const k = rInt(1, 9);
      c = Math.round((b * b) / (4 * a)) + k;
      if(qOf(a, b, c).n <= 0) c += 1;
    } else {
      c = (coin() ? 1 : -1) * rInt(1, lv === "sweet" ? 14 : 40);
    }
    return { kind:"use", level:lv, a:a, b:b, c:c, tpl:tpl.id };
  }

  /* ===================== THE AREA MODEL, DRAWN ===================== */
  // SVG collapses runs of whitespace and has no <sup>, so every label is
  // assembled from tspans: digits upright, letters in the maths italic, and
  // the square as a raised, smaller tspan.
  function svgMath(s){
    let out = "", i = 0;
    while(i < s.length){
      const ch = s[i];
      if(ch === "²"){ out += '<tspan dy="-0.40em" font-size="0.62em">2</tspan>'; i++; continue; }
      if(/[a-zA-Z]/.test(ch)){
        let run = "";
        while(i < s.length && /[a-zA-Z]/.test(s[i])) run += s[i++];
        out += MATH_ALPHA ? '<tspan>' + mathItalic(run) + '</tspan>'
                          : '<tspan font-style="italic">' + run + '</tspan>';
        continue;
      }
      let run = "";
      while(i < s.length && !/[a-zA-Z²]/.test(s[i])) run += s[i++];
      out += '<tspan>' + esc(run) + '</tspan>';
    }
    return out;
  }
  function svgLabel(x, y, s, size, fill, anchor){
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle")
      + '" font-family="var(--mathFont)" font-weight="500" font-size="' + size + '" fill="' + fill + '">'
      + svgMath(s) + '</text>';
  }
  function svgBox(x, y, w, h, val, isKey){
    const r = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="#fff" '
      + 'stroke="' + (isKey ? "#16a34a" : "#111827") + '" stroke-width="1.7"'
      + (isKey ? "" : ' stroke-dasharray="5 4"') + ' />';
    return r + (isKey ? svgLabel(x + w / 2, y + h / 2 + 6, val, 17, "#16a34a") : "");
  }

  function svgModel(q, isKey){
    const h = q.b / 2, neg = h < 0, ah = Math.abs(h);
    const XS = 104, HS = 58, OX = 56, OY = 42, PR = 14, PB = 14;
    const W = OX + XS + HS + PR, H = OY + XS + HS + PB;
    const cell = (x, y, w, hh, fill, edge, dashed) =>
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="6" fill="' + fill
      + '" stroke="' + edge + '" stroke-width="2.2"' + (dashed ? ' stroke-dasharray="6 4"' : "") + ' />'
      + (dashed ? '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="6" fill="url(#cut' + (isKey ? "k" : "") + ')" />' : "");

    const strip = (neg ? MINUS : "") + (ah === 1 ? "" : ah) + "x";
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Area model for x squared plus '
      + q.b + ' x">'
      + '<defs><pattern id="cut' + (isKey ? "k" : "") + '" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
      + '<line x1="0" y1="0" x2="0" y2="9" stroke="#16a34a" stroke-width="1.5" opacity=".45" /></pattern></defs>';

    s += cell(OX, OY, XS, XS, "var(--tSq)", "var(--tSqEdge)", false);
    s += svgLabel(OX + XS / 2, OY + XS / 2 + 8, "x²", 25, "var(--tSqInk)");
    s += cell(OX + XS, OY, HS, XS, "var(--tX)", "var(--tXEdge)", neg);
    s += svgLabel(OX + XS + HS / 2, OY + XS / 2 + 6, strip, 17, "var(--tXInk)");
    s += cell(OX, OY + XS, XS, HS, "var(--tX)", "var(--tXEdge)", neg);
    s += svgLabel(OX + XS / 2, OY + XS + HS / 2 + 6, strip, 17, "var(--tXInk)");
    // the corner is the question: pale pink, and empty until the key
    s += '<rect x="' + (OX + XS) + '" y="' + (OY + XS) + '" width="' + HS + '" height="' + HS
      + '" rx="6" fill="#fdf2f8" stroke="var(--tPEdge)" stroke-width="2.2" stroke-dasharray="6 4" />';
    s += isKey ? svgLabel(OX + XS + HS / 2, OY + XS + HS / 2 + 7, String(h * h), 19, "var(--tPInk)")
               : svgLabel(OX + XS + HS / 2, OY + XS + HS / 2 + 8, "?", 22, "#f9a8d4");

    // the edges: x is given, the other side is the box
    s += svgLabel(OX + XS / 2, OY - 13, "x", 20, "#334155");
    s += svgBox(OX + XS + HS / 2 - 20, OY - 32, 40, 25, num(h), isKey);
    s += svgLabel(OX - 16, OY + XS / 2 + 7, "x", 20, "#334155", "end");
    s += svgBox(OX - 48, OY + XS + HS / 2 - 13, 40, 25, num(h), isKey);
    return s + '</svg>';
  }

  /* ===================== CARDS ===================== */
  const bx = (val, isKey, wide) =>
    '<span class="box' + (wide ? " wide" : "") + (isKey ? " key" : "") + '">' + (isKey ? val : "") + '</span>';

  function cardHTML(q, isKey){
    const badge = '<span class="qNum ' + q.level + '">' + q.idx + '</span>';
    const h = q.b / 2;

    if(q.kind === "model"){
      return '<div class="qCard cts"><div class="qTop">' + badge
        + '<span class="qExpr sm">' + quadHTML(1, q.b, 0) + '</span></div>'
        + '<div class="qModel">' + svgModel(q, isKey) + '</div>'
        + '<div class="modelFoot"><span class="qExpr sm">' + quadHTML(1, q.b, 0) + " + " + bx(String(h * h), isKey)
        + " = (" + X() + " " + (h < 0 ? MINUS : "+") + " " + bx(String(Math.abs(h)), isKey) + ")" + SQ
        + '</span></div></div>';
    }

    if(q.kind === "gap"){
      const c4 = fr(q.b * q.b, 4), p = fr(q.b, 2);
      return '<div class="qCard cts flat">' + badge
        + '<span class="qExpr">' + quadHTML(1, q.b, 0) + " + " + bx(frAbsHTML(c4), isKey, true)
        + " = (" + X() + " " + (q.b < 0 ? MINUS : "+") + " " + bx(frAbsHTML(p), isKey) + ")" + SQ
        + '</span></div>';
    }

    if(q.kind === "form"){
      const body = '<span class="qExpr">' + quadHTML(q.a, q.b, q.c) + " =</span>"
        + (isKey ? '<span class="ansKey">' + csHTML(q.a, q.b, q.c) + '</span>'
                 : '<span class="ansLine"></span>');
      return '<div class="qCard cts flat">' + badge + body + '</div>';
    }

    if(q.kind === "solve"){
      const work = '<div class="ctsWork ' + q.workH + '"></div>';
      return '<div class="qCard cts"><div class="qTop">' + badge
        + '<span class="qExpr">' + quadHTML(q.a, q.b, q.c) + " = 0</span></div>"
        + (isKey
            ? '<div class="ansKey full"><span class="step">' + squareStepHTML(q.a, q.b, q.c) + '</span></div>'
              + '<div class="ansKey full">' + rootsHTML(q.a, q.b, q.c) + '</div>'
            : work)
        + '</div>';
    }

    // use it
    const Y = '<span class="qExpr sm inl">' + quadHTML(q.a, q.b, q.c, true) + '</span>';
    const Q = '<span class="qExpr sm inl">' + quadHTML(q.a, q.b, q.c) + '</span>';
    const t = USE.find(u => u.id === q.tpl);
    // mathify FIRST, then fill: the tokens are digits so the italiciser walks
    // straight past them, and the expression it drops in is already set
    const fill = s2 => s2.replace(/\{1\}/g, Y).replace(/\{2\}/g, Q);
    const text = fill(mathify(TR({ en:t.q.en, ar:t.q.ar, fa:t.q.fa })));
    let ans = "";
    if(isKey){
      const p = pOf(q.a, q.b), qq = qOf(q.a, q.b, q.c), mp = fr(-p.n, p.d);
      const cs = '<span class="step">' + (q.a === 1 ? "" : "") + csHTML(q.a, q.b, q.c) + '</span>';
      if(q.tpl === "vertex")
        ans = cs + '<span> &nbsp;minimum at (' + frHTML(mp) + ", " + frHTML(qq) + ")</span>";
      else if(q.tpl === "least")
        ans = cs + '<span> &nbsp;smallest value ' + frHTML(qq) + " when " + X() + " = " + frHTML(mp) + "</span>";
      else
        ans = cs + '<span> &nbsp;the square is never negative, so the value is at least ' + frHTML(qq) + " &gt; 0</span>";
      ans = '<span class="ansKey full">' + ans + '</span>';
    } else {
      ans = '<span class="ansLine full"></span><span class="ansLine full"></span>';
    }
    return '<div class="qCard cts"><div class="qTop">' + badge + '<span class="qWord" style="font-size:12.5px;font-weight:850;line-height:1.45;flex:1 1 auto">'
      + text + '</span></div><div class="qFoot" style="width:100%">' + ans + '</div></div>';
  }

  /* ===================== the misconceptions ===================== */
  const REASONS = [
    { scope:"monic",
      q:{ en:"Kim says that to complete the square on <bdi>x&sup2; + 10x</bdi> you add <bdi>10</bdi>, because <bdi>10</bdi> is the number in front of <bdi>x</bdi>. Draw the area model and use it to say what really has to be added.",
          ar:"تقول كيم إنه لإكمال المربع في <bdi>x&sup2; + 10x</bdi> تضيف <bdi>10</bdi>، لأن <bdi>10</bdi> هو معامل <bdi>x</bdi>. ارسم نموذج المساحة واستخدمه لتوضيح ما يجب إضافته فعلًا.",
          fa:"کیم می‌گوید برای کامل کردن مربع در <bdi>x&sup2; + 10x</bdi> باید <bdi>10</bdi> اضافه کنی، چون <bdi>10</bdi> ضریب <bdi>x</bdi> است. مدل مساحت را بکش و با آن بگو واقعاً چه چیزی باید اضافه شود." },
      a:"Half of 10 goes on each strip, so each strip is 5x and the missing corner is 5 × 5 = 25. You add 25, not 10 — what you add is (half of b)², never b." },
    { scope:"monic",
      q:{ en:"Sam writes <bdi>(x + 4)&sup2; = x&sup2; + 16</bdi>. Test it with <bdi>x = 1</bdi>. What is missing, and whereabouts is it in the area model?",
          ar:"يكتب سام <bdi>(x + 4)&sup2; = x&sup2; + 16</bdi>. جرّب ذلك عند <bdi>x = 1</bdi>. ما الناقص؟ وأين يقع في نموذج المساحة؟",
          fa:"سام می‌نویسد <bdi>(x + 4)&sup2; = x&sup2; + 16</bdi>. با <bdi>x = 1</bdi> امتحان کن. چه چیزی کم است و کجای مدل مساحت قرار دارد؟" },
      a:"x = 1 gives 25 on the left and 17 on the right. The missing 8x is the two green strips, 4x each: (x + 4)² = x² + 8x + 16." },
    { scope:"monic",
      q:{ en:"Jess solves <bdi>(x + 3)&sup2; = 25</bdi> and writes <bdi>x + 3 = 5</bdi>, so <bdi>x = 2</bdi>. What has she missed, and what is the other solution?",
          ar:"تحل جيس <bdi>(x + 3)&sup2; = 25</bdi> فتكتب <bdi>x + 3 = 5</bdi>، إذن <bdi>x = 2</bdi>. ما الذي أغفلته؟ وما الحل الآخر؟",
          fa:"جس معادلهٔ <bdi>(x + 3)&sup2; = 25</bdi> را حل می‌کند و می‌نویسد <bdi>x + 3 = 5</bdi>، پس <bdi>x = 2</bdi>. چه چیزی را جا انداخته و پاسخ دیگر چیست؟" },
      a:"A square root has two values: x + 3 = ±5. The second gives x + 3 = −5, so x = −8." },
    { scope:"monic",
      q:{ en:"Ben says <bdi>x&sup2; + 5x</bdi> cannot be completed because <bdi>5</bdi> is odd. What would you tell him? Complete it.",
          ar:"يقول بن إنه لا يمكن إكمال مربع <bdi>x&sup2; + 5x</bdi> لأن <bdi>5</bdi> عدد فردي. بماذا تجيبه؟ أكمل المربع.",
          fa:"بن می‌گوید <bdi>x&sup2; + 5x</bdi> را نمی‌شود کامل کرد چون <bdi>5</bdi> فرد است. به او چه می‌گویی؟ آن را کامل کن." },
      a:"Half of 5 is 5/2, which is a perfectly good length. x² + 5x + 25/4 = (x + 5/2)². An odd b only means the answer is a fraction." },
    { scope:"monic",
      q:{ en:"Ali completes the square on <bdi>x&sup2; &minus; 6x</bdi> and writes <bdi>(x &minus; 3)&sup2; &minus; 9</bdi>. Another student writes <bdi>(x &minus; 3)&sup2; + 9</bdi>. Expand both and explain which is right.",
          ar:"يكمل علي مربع <bdi>x&sup2; &minus; 6x</bdi> فيكتب <bdi>(x &minus; 3)&sup2; &minus; 9</bdi>، ويكتب طالب آخر <bdi>(x &minus; 3)&sup2; + 9</bdi>. فُكَّ القوسين في كليهما وبيّن أيهما الصواب.",
          fa:"علی مربع <bdi>x&sup2; &minus; 6x</bdi> را کامل می‌کند و می‌نویسد <bdi>(x &minus; 3)&sup2; &minus; 9</bdi>؛ دانش‌آموز دیگری <bdi>(x &minus; 3)&sup2; + 9</bdi> می‌نویسد. هر دو را باز کن و بگو کدام درست است." },
      a:"(x − 3)² = x² − 6x + 9, so 9 was added and has to be taken straight back off: x² − 6x = (x − 3)² − 9." },
    { scope:"any",
      q:{ en:"Two students complete the square on <bdi>2x&sup2; + 12x + 5</bdi>. One writes <bdi>(2x + 6)&sup2; &minus; 31</bdi>, the other <bdi>2(x + 3)&sup2; &minus; 13</bdi>. Expand both and decide.",
          ar:"طالبان يكملان مربع <bdi>2x&sup2; + 12x + 5</bdi>. أحدهما يكتب <bdi>(2x + 6)&sup2; &minus; 31</bdi> والآخر <bdi>2(x + 3)&sup2; &minus; 13</bdi>. فُكَّ القوسين في كليهما وقرِّر.",
          fa:"دو دانش‌آموز مربع <bdi>2x&sup2; + 12x + 5</bdi> را کامل می‌کنند. یکی <bdi>(2x + 6)&sup2; &minus; 31</bdi> و دیگری <bdi>2(x + 3)&sup2; &minus; 13</bdi> می‌نویسد. هر دو را باز کن و تصمیم بگیر." },
      a:"(2x + 6)² = 4x² + 24x + 36 — the wrong x² term. 2(x + 3)² − 13 = 2x² + 12x + 18 − 13 = 2x² + 12x + 5, so the second is right: take the a out first." }
  ];

  function explainHTML(r, isKey){
    return '<div class="explainBox">'
      + '<div class="exHead">' + TR(WS.think) + '</div>'
      + '<div class="exText">' + mathify(TR(r.q)) + '</div>'
      + (isKey ? '<div class="exKey">' + r.a + '</div>' : '<div class="ruled"></div>')
      + '</div>';
  }

  function methodHTML(){
    return '<div class="method"><span class="mh">' + TR(WS.method) + '</span>'
      + '<span class="ms">' + X() + SQ + " + " + IT("b") + X() + " = (" + X() + " + "
      + fracHTML(IT("b"), "2") + ")" + SQ + " " + MINUS + " " + fracHTML(IT("b") + SQ, "4") + '</span>'
      + '<span class="ms">' + IT("a") + X() + SQ + " + " + IT("b") + X() + " + " + IT("c")
      + " = " + IT("a") + "(" + X() + " + " + fracHTML(IT("b"), "2" + IT("a")) + ")" + SQ + " + "
      + IT("c") + " " + MINUS + " " + fracHTML(IT("b") + SQ, "4" + IT("a")) + '</span></div>';
  }

