  const SITE = "https://www.millsmathstools.au";

  /* ===================== worksheet language (EN / Arabic / Farsi) =====================
     Same convention as the trilingual quizzes: the selected language on top,
     English beneath; the maths and all numerals stay LTR/Western.               */
  let LANG = "en";
  try{ LANG = localStorage.getItem("mmt-asf-ws-lang") || "en"; }catch(_){ }
  function TR(o){ if(o==null) return ""; if(typeof o==="string") o={en:o};
    if(LANG==="en"||!o[LANG]) return o.en||"";
    return '<span class="tl" dir="rtl" lang="'+LANG+'">'+o[LANG]+'</span><span class="el">'+(o.en||"")+'</span>'; }

  const WS = {
    addModel:{en:"Add the fractions. Count along the number line, mark the answer, then write it. Simplest form if you can.",
      ar:"اجمع الكسرين. عُدَّ على خط الأعداد، وحدّد الإجابة، ثم اكتبها. بأبسط صورة إن استطعت.",
      fa:"کسرها را جمع کن. روی خط اعداد بشمار، جای پاسخ را علامت بزن، سپس آن را بنویس. اگر می‌توانی به ساده‌ترین صورت."},
    subModel:{en:"Subtract the fractions. Count along the number line, mark the answer, then write it. Simplest form if you can.",
      ar:"اطرح الكسرين. عُدَّ على خط الأعداد، وحدّد الإجابة، ثم اكتبها. بأبسط صورة إن استطعت.",
      fa:"کسرها را تفریق کن. روی خط اعداد بشمار، جای پاسخ را علامت بزن، سپس آن را بنویس. اگر می‌توانی به ساده‌ترین صورت."},
    addPlain:{en:"Add the fractions. Give your answer in simplest form.",
      ar:"اجمع الكسرين. اكتب إجابتك في أبسط صورة.",
      fa:"کسرها را جمع کن. پاسخ را به ساده‌ترین صورت بنویس."},
    subPlain:{en:"Subtract the fractions. Give your answer in simplest form.",
      ar:"اطرح الكسرين. اكتب إجابتك في أبسط صورة.",
      fa:"کسرها را تفریق کن. پاسخ را به ساده‌ترین صورت بنویس."},
    answer:{en:"Answer:",ar:"الإجابة:",fa:"پاسخ:"},
    name:{en:"Name",ar:"الاسم",fa:"نام"},
    date:{en:"Date",ar:"التاريخ",fa:"تاریخ"}
  };

  /* ===================== number helpers (ported from the teaching tool) ===================== */
  function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a; }
  function lcm(a,b){ return a/(gcd(a,b)||1)*b; }

  function derived(q){
    const D=lcm(q.b,q.d);
    const A=q.a*D/q.b, C=q.c*D/q.d;
    const S=q.op==="add" ? A+C : A-C;
    const g=gcd(S,D)||1;
    return { D, A, C, S, g, sn:S/g, sd:D/g, va:q.a/q.b, value:S/D };
  }

  /* ===================== HTML fraction bits (sign-aware) ===================== */
  function fractionHTML(num, den){
    if(num<0) return '<span class="negSign">&minus;</span>'+fractionHTML(-num,den);
    return '<span class="fraction"><span class="top">'+num+'</span><span class="bar"></span><span class="bottom">'+den+'</span></span>';
  }
  function mixedHTML(n,d){
    if(n<0) return '<span class="negSign">&minus;</span>'+mixedHTML(-n,d);
    if(d===1) return String(n);
    if(n<d) return fractionHTML(n,d);
    const w=Math.floor(n/d), r=n-w*d;
    if(r===0) return String(w);
    return '<span class="mixedNum"><span>'+w+'</span>'+fractionHTML(r,d)+'</span>';
  }
  // the answer chain the key prints: S/D [= simplest] [= mixed]
  function answerHTML(q){
    const v=derived(q);
    if(v.S===0) return "0";
    let s=fractionHTML(v.S,v.D);
    if(v.g>1) s+=' <span class="eq">=</span> '+(v.sd===1 ? String(v.sn) : fractionHTML(v.sn,v.sd));
    if(Math.abs(v.sn)>v.sd && v.sd>1) s+=' <span class="eq">=</span> '+mixedHTML(v.sn,v.sd);
    return s;
  }

  /* ===================== the model =====================
     The teaching tool's scaffold at the moment the thinking happens: the two
     bars in their OWN units, and a number line already cut into the COMMON
     unit with the starting fraction marked. The student counts on (or back)
     and marks the answer — the line does not give it away.                    */

  const SVG_W = 520, SVG_H = 168;
  const L = 46, R = 480;
  const BAR_H = 15, Y_A = 5, Y_B = 26;
  const LINE_Y = 106;

  const C = {
    segA:"#7c3aed", segB:"#2563eb", take:"#db2777",
    frame:"#d7dde5", faint:"#cbd5e1",
    line:"#1e293b", whole:"#0f172a", muted:"#64748b"
  };

  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

  function svgText(x,y,str,o){
    o = o || {};
    return '<text x="'+x+'" y="'+y+'" text-anchor="'+(o.anchor||"middle")+'"'
      + ' font-size="'+(o.size||15)+'" font-weight="'+(o.weight||"800")+'"'
      + ' fill="'+(o.fill||C.line)+'"'
      + (o.family? ' font-family="'+o.family+'"' : '')
      + ' stroke="#fff" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round"'
      + '>'+esc(str)+'</text>';
  }
  function svgLine(x1,y1,x2,y2,stroke,w,dash){
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  }
  function fracWidth(n,d,fs){ return Math.max(String(Math.abs(n)).length,String(d).length)*fs*0.58+8; }
  function svgFrac(cx,cy,n,d,fs,fill){
    const barW = fracWidth(n,d,fs);
    return '<g>'
      + svgText(cx, cy-fs*0.30, String(n), {size:fs, fill:fill})
      + svgLine(cx-barW/2, cy+fs*0.06, cx+barW/2, cy+fs*0.06, fill, Math.max(1.8,fs*0.09))
      + svgText(cx, cy+fs*1.02, String(d), {size:fs, fill:fill})
      + '</g>';
  }

  function modelSVG(q){
    const v=derived(q);
    const amax = v.value>1 ? 2 : 1;
    const amin = v.value<0 ? -1 : 0;
    const X = u => L + ((u-amin)/(amax-amin))*(R-L);
    const x0=X(0), x1=X(1), xva=X(v.va);
    const add=(q.op==="add");

    let s = '<svg viewBox="0 0 '+SVG_W+' '+SVG_H+'" role="img" aria-label="'
      + esc('Fraction bars for '+q.a+'/'+q.b+(add?' plus ':' minus ')+q.c+'/'+q.d
        +' above a number line cut into '+v.D+' equal parts')+'">';

    // ---- the two bars, each in its own unit ----
    function bar(y,den,count,color){
      let b='<rect x="'+x0+'" y="'+y+'" width="'+(x1-x0)+'" height="'+BAR_H+'" rx="4" fill="#fff" stroke="'+C.frame+'" stroke-width="1.6"/>';
      for(let k=1;k<den;k++){
        const x=x0+(x1-x0)*k/den;
        b+=svgLine(x,y+1.5,x,y+BAR_H-1.5,C.faint,1.4);
      }
      b+='<rect x="'+x0+'" y="'+y+'" width="'+((x1-x0)*count/den)+'" height="'+BAR_H+'" rx="4" fill="'+color+'" fill-opacity="0.78"/>';
      for(let k=1;k<count;k++){
        const x=x0+(x1-x0)*k/den;
        b+=svgLine(x,y+2,x,y+BAR_H-2,"#fff",1.8);
      }
      return b;
    }
    // the printed equation sits directly above the card, so the bars carry no
    // side labels — first fraction on top in purple, second below in blue/pink
    s += bar(Y_A,q.b,q.a,C.segA);
    s += bar(Y_B,q.d,q.c, add?C.segB:C.take);

    // ---- the number line, already cut into the common unit ----
    s += svgLine(L, LINE_Y, R, LINE_Y, C.line, 2.6);
    const endTick=(x)=>svgLine(x,LINE_Y-13,x,LINE_Y+13,C.line,3);
    s += endTick(L);
    if(amin===-1){
      s += svgText(L, LINE_Y+30, "−1", {size:15});
      s += endTick(x0);
      s += svgText(x0, LINE_Y+30, "0", {size:15});
    }else{
      s += svgText(L, LINE_Y+30, "0", {size:15});
    }
    s += endTick(x1);
    s += svgText(x1, LINE_Y+30, "1 whole", {size:13, fill:C.whole, family:"var(--uiFont)", weight:"900"});
    if(amax===2){
      s += endTick(X(2));
      s += svgText(X(2), LINE_Y+30, "2", {size:15});
    }
    const from=Math.round(amin*v.D), to=Math.round(amax*v.D);
    for(let k=from+1;k<to;k++){
      if(k % v.D === 0) continue;
      s += svgLine(X(k/v.D), LINE_Y-7, X(k/v.D), LINE_Y+7, C.faint, 1.5);
    }
    // the start is marked; the answer is not — that is the work
    s += svgLine(xva, LINE_Y-11, xva, LINE_Y+11, C.segA, 3);
    s += svgFrac(xva, LINE_Y+28, q.a, q.b, 13, C.segA);

    s += '</svg>';
    return s;
  }

  /* ===================== the question banks =====================
     The ladder mirrors the teaching tool and quiz:
       same      — count like parts, no renaming (Sweet)
       related   — one denominator divides the other, one bar renames (Mild)
       unrelated — both rename into a genuinely new unit (Medium)
     Mixed spice deals the three tiers in a repeating ladder, so one paper
     differentiates across a whole class.                                       */

  const RELATED_PAIRS=[[2,4],[2,6],[2,8],[2,10],[2,12],[3,6],[3,9],[3,12],[4,8],[4,12],[5,10],[6,12]];
  const UNREL_MODEL=[[2,3],[2,5],[2,7],[2,9],[3,4],[3,5],[4,5],[4,6],[4,10],[6,9]];   // lcm <= 20 keeps ticks printable
  const UNREL_PLAIN=UNREL_MODEL.concat([[3,7],[3,8],[6,8],[8,12]]);
  // Extra hot: coprime pairs, denominators <= 10 — the new unit is always the
  // denominators multiplied. The plain pool keeps the products substantial;
  // with the model on, products cap at 20 so the printed ticks stay readable.
  const COPRIME_PLAIN=[[2,9],[3,7],[3,8],[3,10],[4,5],[4,7],[4,9],[5,6],[5,7],[5,8],[5,9],[6,7],[7,8],[7,9],[7,10],[8,9],[9,10]];
  const COPRIME_MODEL=[[2,3],[2,5],[2,7],[2,9],[3,4],[3,5],[4,5]];

  const TIER_LABEL = { same:"Sweet — same denominators", related:"Mild — related denominators",
                       unrelated:"Medium — unrelated denominators",
                       coprime:"Extra hot — non-related denominators", mixed:"Mixed spice" };
  const TIER_BADGE = { same:"friendly", related:"mild", unrelated:"spicy", coprime:"xhot" };
  const TIERS = ["same","related","unrelated","coprime"];

  function randInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
  function choice(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

  function buildQuestion(tier, op, opts, seen){
    for(let tries=0; tries<700; tries++){
      let b,d;
      if(tier==="same"){ b=d=randInt(3,12); }
      else{
        const pool = tier==="related" ? RELATED_PAIRS
                   : tier==="coprime" ? (opts.model ? COPRIME_MODEL : COPRIME_PLAIN)
                   : (opts.model ? UNREL_MODEL : UNREL_PLAIN);
        let pr=choice(pool);
        if(Math.random()<0.5) pr=[pr[1],pr[0]];
        b=pr[0]; d=pr[1];
      }
      const D=lcm(b,d);
      const a=randInt(1,b-1), c=randInt(1,d-1);
      // Extra hot: both fractions in simplest form (2/6 would reduce to 1/3)
      if(tier==="coprime" && (gcd(a,b)!==1 || gcd(c,d)!==1)) continue;
      const A=a*D/b, Cc=c*D/d;
      const S = op==="add" ? A+Cc : A-Cc;
      if(op==="add"){
        const improper = opts.improper && Math.random()<0.3;
        if(improper ? S<=D : S>D) continue;
        if(S>D && opts.model && D>12) continue;      // a 0..2 line stays readable
      }else{
        const negative = opts.negative && Math.random()<0.35;
        if(negative ? S>=0 : S<=0) continue;         // no zero answers
      }
      const key=a+"/"+b+op+c+"/"+d;
      if(seen.has(key)) continue;
      seen.add(key);
      return { a,b,c,d, op, tier };
    }
    // fall back rather than loop for ever — a repeat is better than a blank card
    return op==="add" ? { a:1,b:4,c:2,d:4, op:"add", tier:"same" }
                      : { a:3,b:4,c:1,d:4, op:"sub", tier:"same" };
  }

  function buildQuestions(levelKey, count, opts){
    const seen = new Set();
    const list = [];
    for(let i=0;i<count;i++){
      if(seen.size > 110) seen.clear();
      const tier = (levelKey==="mixed") ? TIERS[i % TIERS.length] : levelKey;
      const op = opts.op==="both" ? (i%2===0 ? "add" : "sub") : opts.op;
      list.push(buildQuestion(tier, op, opts, seen));
    }
    return list;
  }

