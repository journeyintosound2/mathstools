  const SITE = "https://www.millsmathstools.au";
  const $ = id => document.getElementById(id);

  /* ===================== worksheet language (EN / Arabic / Farsi) =====================
     Same convention as the other creators: the chosen language on top, English
     beneath. Every numeral and every fraction stays Western and LTR, isolated
     with <bdi> so it does not flip inside a right-to-left sentence.        */
  let LANG = "en";
  try{ LANG = localStorage.getItem("mmt-mulf-ws-lang") || "en"; }catch(_){ }
  function TR(o){
    if(o==null) return "";
    if(typeof o==="string") o={en:o};
    if(LANG==="en" || !o[LANG]) return o.en||"";
    return '<span class="tl" dir="rtl" lang="'+LANG+'">'+o[LANG]+'</span>'
         + '<span class="el">'+(o.en||"")+'</span>';
  }

  const WS = {
    shade:{ en:"Shade the model. Write the product.",
      ar:"ظلِّل النموذج. اكتب حاصل الضرب.",
      fa:"مدل را رنگ کن. حاصل‌ضرب را بنویس." },
    finish:{ en:"The second fraction is shaded. Cut the square the other way, shade it, and write the product.",
      ar:"الكسر الثاني مظلَّل. قسِّم المربع في الاتجاه الآخر، ظلِّله، واكتب حاصل الضرب.",
      fa:"کسر دوم رنگ شده است. مربع را در جهت دیگر تقسیم کن، رنگ کن و حاصل‌ضرب را بنویس." },
    read:{ en:"Write the multiplication each model shows.",
      ar:"اكتب عملية الضرب التي يمثّلها كل نموذج.",
      fa:"ضربی را که هر مدل نشان می‌دهد بنویس." },
    nopart:{ en:"Cut each square up yourself. Shade it, then write the product.",
      ar:"قسِّم كل مربع بنفسك. ظلِّله، ثم اكتب حاصل الضرب.",
      fa:"هر مربع را خودت تقسیم کن. رنگ کن، سپس حاصل‌ضرب را بنویس." },
    nomodel:{ en:"Work these out.",
      ar:"أوجد الناتج.",
      fa:"این‌ها را حساب کن." },
    simplest:{ en:"Answer, then simplest form.",
      ar:"الإجابة، ثم أبسط صورة.",
      fa:"پاسخ، سپس ساده‌ترین صورت." },
    cont:{ en:"continued", ar:"تابع", fa:"ادامه" },
    explain:{ en:"\u270E Explain your thinking",
              ar:"\u270E اشرح تفكيرك",
              fa:"\u270E فکرت را توضیح بده" },
    name:{ en:"Name", ar:"الاسم", fa:"نام" },
    date:{ en:"Date", ar:"التاريخ", fa:"تاریخ" }
  };

  /* ===================== helpers ===================== */
  function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a; }
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function rnd(lo,hi){ return lo+Math.floor(Math.random()*(hi-lo+1)); }
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function frHTML(n,d){ return '<span class="fr"><span class="n">'+n+'</span><span class="d">'+d+'</span></span>'; }
  function frBDI(n,d){ return '<bdi>'+frHTML(n,d)+'</bdi>'; }
  /* A place to write. On a key, the answer written into that place. */
  function ansHTML(key, q, wantSimplest, full){
    const cls = full ? " full" : "";
    if(!key) return '<span class="ansLine'+cls+(wantSimplest&&!full?" long":"")+'"></span>';
    let s = frHTML(q.pn,q.pd);
    if(wantSimplest && q.g>1) s += '<span class="eq">=</span>'+frHTML(q.sn,q.sd);
    return '<span class="ansKey'+cls+'">'+s+'</span>';
  }
  /* the Read section: the student writes the whole multiplication */
  function readAnsHTML(key, q, wantSimplest){
    if(!key) return '<span class="ansLine full"></span>';
    let s = frHTML(q.a,q.b)+'<span class="eq">&times;</span>'+frHTML(q.c,q.d)
          + '<span class="eq">=</span>'+frHTML(q.pn,q.pd);
    if(wantSimplest && q.g>1) s += '<span class="eq">=</span>'+frHTML(q.sn,q.sd);
    return '<span class="ansKey full">'+s+'</span>';
  }

  /* ===================== the model =====================
     One unit square. Columns come from the SECOND fraction (the amount we
     take a part of), rows from the FIRST. Shaded once = light, twice = dark,
     exactly as in the teaching tool.                                       */
  const M = { shade1:"#dbeafe", shade2:"#93c5fd", edge:"#2563eb", ink:"#1f2937" };

  /* mode: blank | cutBoth | halfDone | full   */
  function modelSVG(q, mode){
    const S=100, a=q.a, b=q.b, c=q.c, d=q.d;   // a/b (down, rows) × c/d (across, cols)
    const wA=(c/d)*S, hD=(a/b)*S;
    let s='<svg viewBox="-3 -3 '+(S+6)+' '+(S+6)+'" role="img" aria-label="'
      + esc("A unit square area model for "+a+" over "+b+" times "+c+" over "+d)+'">';

    if(mode==="full"){
      s+='<rect x="0" y="0" width="'+wA+'" height="'+S+'" fill="'+M.shade1+'"/>';
      s+='<rect x="0" y="0" width="'+S+'" height="'+hD+'" fill="'+M.shade1+'"/>';
      s+='<rect x="0" y="0" width="'+wA+'" height="'+hD+'" fill="'+M.shade2+'"/>';
    }else if(mode==="halfDone"){
      s+='<rect x="0" y="0" width="'+wA+'" height="'+S+'" fill="'+M.shade1+'"/>';
    }
    if(mode!=="blank"){
      for(let i=1;i<d;i++){
        const x=(i/d)*S;
        s+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+S+'" stroke="'+M.edge+'" stroke-width="0.9" opacity="0.6"/>';
      }
      if(mode!=="halfDone"){
        for(let j=1;j<b;j++){
          const y=(j/b)*S;
          s+='<line x1="0" y1="'+y+'" x2="'+S+'" y2="'+y+'" stroke="'+M.edge+'" stroke-width="0.9" opacity="0.6"/>';
        }
      }
    }
    s+='<rect x="0" y="0" width="'+S+'" height="'+S+'" fill="none" stroke="'+M.ink+'" stroke-width="2.2"/>';
    return s+'</svg>';
  }

  function plainSquare(cols,rows){
    const S=100;
    let s='<svg viewBox="-3 -3 106 106" role="img" aria-label="A blank unit square">';
    for(let i=1;i<cols;i++) s+='<line x1="'+(i/cols*S)+'" y1="0" x2="'+(i/cols*S)+'" y2="'+S+'" stroke="'+M.edge+'" stroke-width="0.9" opacity="0.45"/>';
    for(let j=1;j<rows;j++) s+='<line x1="0" y1="'+(j/rows*S)+'" x2="'+S+'" y2="'+(j/rows*S)+'" stroke="'+M.edge+'" stroke-width="0.9" opacity="0.45"/>';
    s+='<rect x="0" y="0" width="100" height="100" fill="none" stroke="'+M.ink+'" stroke-width="2.2"/>';
    return s+'</svg>';
  }

  /* ===================== the level ladder ===================== */
  const LEVELS = {
    sweet:  { dens:[2,3,4],          bare:[2,3,4,5],              unitOnly:true },
    mild:   { dens:[2,3,4,5,6],      bare:[2,3,4,5,6],            noSimplify:true },
    medium: { dens:[2,3,4,5,6,8],    bare:[2,3,4,5,6,8,9,10] },
    spicy:  { dens:[3,4,5,6,8],      bare:[3,4,5,6,7,8,9,10,12],  mustSimplify:true }
  };
  const ORDER = ["sweet","mild","medium","spicy"];
  const SEC_LETTER = ["A","B","C","D","E","F"];
  const MODEL_CAP = 48;     // b×d must stay shadeable by hand

  /* ===================== the sections =====================
     Every kind that shows a square gets THREE per row — the model is the
     point, so it takes the width. Only the model-free fluency section packs
     more across.                                                          */
  const KINDS = {
    shade:   { model:true,  mode:"cutBoth",  text:WS.shade,   cols:{roomy:3,normal:3,tight:3} },
    finish:  { model:true,  mode:"halfDone", text:WS.finish,  cols:{roomy:3,normal:3,tight:3} },
    read:    { model:true,  mode:"full",     text:WS.read,    cols:{roomy:3,normal:3,tight:3} },
    nopart:  { model:true,  mode:"blank",    text:WS.nopart,  cols:{roomy:3,normal:3,tight:3} },
    nomodel: { model:false, mode:null,       text:WS.nomodel, cols:{roomy:3,normal:4,tight:5} }
  };
  const KIND_IDS = ["shade","finish","read","nopart","nomodel"];
  const TOGGLE_ID = { shade:"kShade", finish:"kFinish", read:"kRead",
                      nopart:"kNopart", nomodel:"kNomodel" };
  const COUNT_ID  = { shade:"nShade", finish:"nFinish", read:"nRead",
                      nopart:"nNopart", nomodel:"nNomodel" };
  const DEFAULT_N = { shade:6, finish:6, read:6, nopart:6, nomodel:8 };

  /* how many of each section the teacher asked for */
  function sectionCounts(){
    const out={};
    KIND_IDS.forEach(k=>{
      const on=$(TOGGLE_ID[k]).checked;
      const n=Math.max(0, Math.min(40, parseInt($(COUNT_ID[k]).value,10)||0));
      out[k]= on ? n : 0;
    });
    return out;
  }
  function totalAsked(){
    const c=sectionCounts();
    return KIND_IDS.reduce((t,k)=>t+c[k],0);
  }

  const DENSITY = { roomy:{ sq:"52mm" }, normal:{ sq:"46mm" }, tight:{ sq:"38mm" } };

  function makeQ(level, kind, preferSimplify){
    const L=LEVELS[level] || LEVELS.mild;
    const hasModel=KINDS[kind].model;
    const pool = hasModel ? L.dens : (L.bare||L.dens);
    let best=null;
    for(let t=0;t<500;t++){
      const b=pick(pool), d=pick(pool);
      if(hasModel && b*d>MODEL_CAP) continue;
      const a=L.unitOnly?1:rnd(1,b-1);
      const c=L.unitOnly?1:rnd(1,d-1);
      const g=gcd(a*c,b*d);
      const q={ a,b,c,d, level, kind, g, pn:a*c, pd:b*d, sn:(a*c)/g, sd:(b*d)/g };
      if(L.mustSimplify && g===1){ best=best||q; continue; }
      if(L.noSimplify && g>1){ best=best||q; continue; }
      if(preferSimplify && g===1 && t<300){ best=best||q; continue; }
      return q;
    }
    if(best) return best;
    return { a:1,b:2,c:1,d:3, level, kind, g:1, pn:1, pd:6, sn:1, sd:6 };
  }

  /* ===================== one card ===================== */
  function cardHTML(q, key, wantSimplest){
    const K=KINDS[q.kind];
    // on a key the model is shaded in, so the teacher marks the picture too.
    // The square is the same size either way, so pagination is unaffected.
    const mode = (key && K.model && K.mode!=="full") ? "full" : K.mode;

    if(!K.model){
      // plain fluency: one line, no picture
      return '<div class="qCard mf flat">'
        + '<span class="qNum '+q.level+'">'+q.idx+'</span>'
        + '<span class="qExpr">'+frHTML(q.a,q.b)+'<span>&times;</span>'+frHTML(q.c,q.d)+'</span>'
        + '<span class="eq">=</span>'
        + ansHTML(key,q,wantSimplest,false)
        + '</div>';
    }

    if(q.kind==="read"){
      return '<div class="qCard mf">'
        + '<div class="qTop"><span class="qNum '+q.level+'">'+q.idx+'</span></div>'
        + '<div class="qModel">'+modelSVG(q,mode)+'</div>'
        + '<div class="qFoot">'+readAnsHTML(key,q,wantSimplest)+'</div>'
        + '</div>';
    }

    return '<div class="qCard mf">'
      + '<div class="qTop"><span class="qNum '+q.level+'">'+q.idx+'</span>'
      +   '<span class="qExpr">'+frHTML(q.a,q.b)+'<span>&times;</span>'+frHTML(q.c,q.d)+'</span></div>'
      + '<div class="qModel">'+modelSVG(q,mode)+'</div>'
      + '<div class="qFoot"><span class="eq">=</span>'+ansHTML(key,q,wantSimplest,false)+'</div>'
      + '</div>';
  }

  function sectionHTML(block, key, D, wantSimplest){
    const K=KINDS[block.kind];
    let cols=K.cols[block.density]||3;
    // asking for the simplest form too means more to write on one line,
    // so the model-free section drops a column to make room
    if(!K.model && wantSimplest) cols=Math.max(2, cols-1);
    const txt = wantSimplest ? {
      en: K.text.en+" "+WS.simplest.en,
      ar: K.text.ar+" "+WS.simplest.ar,
      fa: K.text.fa+" "+WS.simplest.fa
    } : K.text;
    const head = TR(txt);
    return '<div class="section">'
      + '<div class="secHead"><span class="secLetter">'+block.letter+'</span>'
      +   '<span class="secText">'+head+'</span>'
      +   (block.cont?'<span class="secCont">'+TR(WS.cont)+'</span>':'')
      + '</div>'
      + '<div class="qGrid" style="--cols:'+cols+';--sq:'+D.sq+'">'
      +   block.qs.map(q=>cardHTML(q,key,wantSimplest)).join("")
      + '</div>'
      + '</div>';
  }

  /* ===================== reasoning prompts =====================
     {1} {2} {3} are filled with LTR fractions after translation.          */
  const REASONS = [
    { cols:4, rows:3, f:[[3,4],[2,3]],
      t:{ en:"Mia says multiplying always makes a number bigger, so {1} × {2} must be more than {1}. Shade the square and explain what really happens.",
          ar:"تقول ميا إن الضرب يجعل العدد أكبر دائمًا، لذا لا بد أن {1} × {2} أكبر من {1}. ظلِّل المربع واشرح ما يحدث حقًا.",
          fa:"میا می‌گوید ضرب همیشه عدد را بزرگ‌تر می‌کند، پس {1} × {2} باید از {1} بیشتر باشد. مربع را رنگ کن و توضیح بده واقعاً چه اتفاقی می‌افتد." },
      key:"The answer is 6/12 = 1/2, LESS than both 3/4 and 2/3. Taking a part OF a part can only make it smaller. Multiplying makes a number bigger only when you multiply by more than 1." },
    { cols:3, rows:2, f:[[1,2],[1,3]],
      t:{ en:"Sam says you need a common denominator to multiply, like adding. Use {1} × {2} to show why he does not.",
          ar:"يقول سام إنك تحتاج مقامًا مشتركًا للضرب كما في الجمع. استخدم {1} × {2} لتبيّن أنه لا يحتاجه.",
          fa:"سام می‌گوید برای ضرب مثل جمع به مخرج مشترک نیاز داری. با {1} × {2} نشان بده که نیازی نیست." },
      key:"The two sets of cuts make the common unit by themselves — the square ends up in 2 × 3 = 6 equal sixths without anyone renaming anything. Adding needs matching pieces first; multiplying creates them." },
    { cols:4, rows:3, f:[[2,3],[3,4],[5,12]],
      t:{ en:"Ali shades 2 rows and 3 columns for {1} × {2} and answers {3}, because 2 + 3 = 5 strips are shaded. What has Ali counted?",
          ar:"ظلَّل علي صفّين و3 أعمدة لـ {1} × {2} وأجاب {3}، لأن 2 + 3 = 5 شرائط مظلَّلة. ماذا عدَّ علي؟",
          fa:"علی برای {1} × {2} تعداد 2 ردیف و 3 ستون را رنگ کرد و پاسخ داد {3}، چون 2 + 3 = 5 نوار رنگ شده است. علی چه چیزی را شمرده است؟" },
      key:"Ali counted strips, not the rectangle where the two shadings CROSS. The answer is the double-shaded block: 2 rows × 3 columns = 6 pieces, so 6/12." },
    { cols:2, rows:2, f:[[1,2],[2,4]],
      t:{ en:"Kim works out {1} × {1} as {2} by adding the tops and the bottoms. Draw the square. What is the real answer?",
          ar:"حسبت كيم {1} × {1} فحصلت على {2} بجمع البسوط والمقامات. ارسم المربع. ما الإجابة الصحيحة؟",
          fa:"کیم {1} × {1} را با جمع کردن صورت‌ها و مخرج‌ها برابر {2} گرفت. مربع را رسم کن. پاسخ درست چیست؟" },
      key:"The real answer is 1/4 — half of a half. 2/4 = 1/2 is the whole of one half, not half of it. Kim added instead of multiplying." },
    { cols:5, rows:2, f:[[1,2],[1,5]],
      t:{ en:"Using one square, explain why the two bottom numbers multiply. Why does cutting into {1}s one way and {2}s the other way give tenths?",
          ar:"باستخدام مربع واحد، اشرح لماذا يُضرب المقامان. لماذا يعطي التقسيم إلى {1} في اتجاه وإلى {2} في الاتجاه الآخر أعشارًا؟",
          fa:"با یک مربع توضیح بده چرا دو مخرج در هم ضرب می‌شوند. چرا تقسیم به {1} در یک جهت و {2} در جهت دیگر، دَه‌دهم می‌دهد؟" },
      key:"Each cut goes right across the whole square, so the 2 rows are each cut into 5 — 2 × 5 = 10 equal pieces in the whole. The denominator counts the pieces the WHOLE is broken into." },
    { cols:4, rows:3, f:[[3,4],[2,3]],
      t:{ en:"Which is bigger: {1} of {2}, or {2} of {1}? Draw both squares, then say what you notice.",
          ar:"أيهما أكبر: {1} من {2}، أم {2} من {1}؟ ارسم المربعين، ثم اذكر ما تلاحظه.",
          fa:"کدام بزرگ‌تر است: {1} از {2} یا {2} از {1}؟ هر دو مربع را رسم کن، سپس بگو چه می‌بینی." },
      key:"They are equal — 6/12 = 1/2 both times. The second square is the first turned on its side: the same rectangle, so the same area. That is why the order does not matter." },
    { cols:5, rows:2, f:[[3,5],[1,2],[4,7]],
      t:{ en:"A rectangle is {1} wide and {2} tall. Ben says it covers {3} of the square. Draw it. What has Ben done?",
          ar:"مستطيل عرضه {1} وارتفاعه {2}. يقول بن إنه يغطي {3} من المربع. ارسمه. ماذا فعل بن؟",
          fa:"مستطیلی به پهنای {1} و بلندی {2} است. بن می‌گوید {3} مربع را می‌پوشاند. آن را رسم کن. بن چه کاری کرده است؟" },
      key:"Ben added across the tops and the bottoms. The square is cut into 5 × 2 = 10 pieces and the rectangle covers 3 × 1 = 3 of them, so 3/10 — less than a half, as the picture shows." },
    { cols:6, rows:4, f:[[1,4],[2,3],[1,6]],
      t:{ en:"Show with one square that {1} × {2} and {3} are the same amount.",
          ar:"بيّن بمربع واحد أن {1} × {2} و{3} مقدار واحد.",
          fa:"با یک مربع نشان بده که {1} × {2} و {3} یک مقدار هستند." },
      key:"1/4 × 2/3 = 2/12, and 2 twelfths cover exactly the same area as 1 of 6 equal parts. Same amount, simpler name — the pieces just re-group." }
  ];

  function reasonText(r){
    let s=TR(r.t);
    r.f.forEach((fr,i)=>{ s=s.split("{"+(i+1)+"}").join(frBDI(fr[0],fr[1])); });
    return s;
  }
  function explainHTML(r, key){
    return '<div class="explainBox">'
      + '<div class="exHead">'+TR(WS.explain)+'</div>'
      + '<div class="exText">'+reasonText(r)+'</div>'
      + '<div class="exSq">'+plainSquare(r.cols,r.rows)+'</div>'
      + (key ? '<div class="exKey"><b>Looking for:</b> '+esc(r.key)+'</div>'
             : '<div class="ruled"></div>')
      + '</div>';
  }

