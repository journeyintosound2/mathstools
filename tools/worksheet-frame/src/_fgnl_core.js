  const OPT = { simp:true, pct:true };
  function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a; }
  function reduce(n,d){ const g=gcd(n,d)||1; return { n:n/g, d:d/g }; }
  function isTerminating(d){ let x=d; while(x%2===0) x/=2; while(x%5===0) x/=5; return x===1; }
  function fmtNum(x){ return String(Number(x.toFixed(10))); }
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

  function pctOf(n,d){
    const g=gcd(100*n,d)||1;
    const rn=(100*n)/g, rd=d/g;
    const whole=Math.floor(rn/rd), rem=rn-whole*rd;
    let kind='rec';
    if(rd===1) kind='int'; else if(isTerminating(rd)) kind='dec';
    return { rn, rd, whole, rem, kind, value:(100*n)/d };
  }
  function decParts(n,d){
    const int=Math.floor(n/d);
    let rem=n%d;
    const seen={}, digits=[];
    let repStart=-1, guard=0;
    while(rem!==0 && guard++<64){
      if(seen[rem]!==undefined){ repStart=seen[rem]; break; }
      seen[rem]=digits.length;
      rem*=10; digits.push(Math.floor(rem/d)); rem=rem%d;
    }
    if(repStart<0) return { int, pre:digits.join(""), rep:"" };
    return { int, pre:digits.slice(0,repStart).join(""), rep:digits.slice(repStart).join("") };
  }

  /* ===================== HTML fraction bits ===================== */
  function fracHTML(n,d){
    return '<span style="display:inline-flex;flex-direction:column;align-items:center;line-height:1;vertical-align:middle;font-size:.88em">'
      + '<span style="padding:0 .3em .04em">'+n+'</span>'
      + '<span style="padding:.05em .3em 0;border-top:.09em solid currentColor">'+d+'</span></span>';
  }
  function decHTML(n,d){
    const p=decParts(n,d);
    let s=p.int+"."+(p.pre||(p.rep?"":"0"));
    if(p.rep) s+='<span style="border-top:.09em solid currentColor">'+p.rep+'</span>&hellip;';
    return s;
  }
  function pctHTML(n,d){
    const p=pctOf(n,d);
    if(p.kind==='int') return p.whole+"%";
    if(p.kind==='dec') return fmtNum(p.value)+"%";
    let s='<span style="display:inline-flex;align-items:center;gap:.1em">';
    if(p.whole>0) s+='<span>'+p.whole+'</span>';
    s+=fracHTML(p.rem,p.rd);
    return s+'</span>%';
  }

  /* ===================== the grid ===================== */
  function gridDims(d){
    let r=1;
    for(let k=1;k*k<=d;k++){ if(d%k===0) r=k; }
    return { r, c:d/r };
  }
  const MAB="#e0a12c", PALE="#fbeccb", EDGE="#1f2937";

  function gridSVG(d, shaded, box, keyFill){
    const dim=gridDims(d);
    const cell=Math.min(box/dim.c, box/dim.r);
    const w=cell*dim.c, h=cell*dim.r;
    const sw=Math.max(0.3, Math.min(1.2, cell*0.13));
    let s='<svg viewBox="-2 -2 '+(w+4)+' '+(h+4)+'" width="'+w+'" role="img" aria-label="'
      + esc(shaded>0 ? shaded+" of "+d+" equal parts shaded" : "a grid of "+d+" equal parts, none shaded")+'">';
    for(let i=0;i<d;i++){
      const row=Math.floor(i/dim.c), col=i%dim.c;
      s+='<rect x="'+(col*cell)+'" y="'+(row*cell)+'" width="'+cell+'" height="'+cell+'"'
        + ' fill="'+(i<shaded ? (keyFill||MAB) : PALE)+'" stroke="'+EDGE+'" stroke-width="'+sw+'"/>';
    }
    s+='<rect x="-1.3" y="-1.3" width="'+(w+2.6)+'" height="'+(h+2.6)+'" fill="none" stroke="'+EDGE+'" stroke-width="1.7"/>';
    return s+'</svg>';
  }

  /* ===================== the number line =====================
     It now runs the full width of the page, so the tick spacing is generous
     enough to actually mark a point on — the single biggest gain from
     dropping the two-column card layout.                                   */
  const LW=900, LH=74, LL=26, LR=874, LY=30;
  const C={ ink:"#0f172a", line:"#334155", target:"#db2777", teal:"#0d9488",
            green:"#16a34a", muted:"#64748b" };

  function sTxt(x,y,str,o){
    o=o||{};
    return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+(o.size||15)+'"'
      + ' font-weight="'+(o.weight||"800")+'" fill="'+(o.fill||C.ink)+'"'
      + (o.family?' font-family="'+o.family+'"':'')
      + ' stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round">'+esc(str)+'</text>';
  }
  function sLine(x1,y1,x2,y2,st,w,dash){
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+st+'" stroke-width="'+w
      + '" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  }
  function sFrac(cx,cy,n,d,fs,fill){
    const bw=Math.max(String(n).length,String(d).length)*fs*0.58+5;
    return sTxt(cx, cy-fs*0.30, String(n), {size:fs, fill})
      + sLine(cx-bw/2, cy+fs*0.06, cx+bw/2, cy+fs*0.06, fill, Math.max(1.3,fs*0.09))
      + sTxt(cx, cy+fs*1.02, String(d), {size:fs, fill});
  }
  const LX = v => LL + v*(LR-LL);

  function lineSVG(lineDen, marks){
    const L=lineDen;
    let s='<svg viewBox="0 0 '+LW+' '+LH+'" preserveAspectRatio="none" role="img" aria-label="'
      + esc("A number line from 0 to 1"+(L>2?" cut into "+L+" equal parts":" showing a half"))+'">'
      + '</svg>';
    // (rebuilt below with a uniform aspect — kept explicit for clarity)
    s='<svg viewBox="0 0 '+LW+' '+LH+'" role="img" aria-label="'
      + esc("A number line from 0 to 1"+(L>2?" cut into "+L+" equal parts":" showing a half"))+'">';

    s+=sLine(LL-18, LY, LR+18, LY, C.line, 2.6);
    s+='<path d="M '+(LL-18)+' '+LY+' l 8 -4.5 l 0 9 z" fill="'+C.line+'"/>';
    s+='<path d="M '+(LR+18)+' '+LY+' l -8 -4.5 l 0 9 z" fill="'+C.line+'"/>';

    for(let k=1;k<L;k++){
      const x=LX(k/L);
      s+=sLine(x, LY-7, x, LY+7, C.line, 1.5);
    }
    [[0,"0"],[1,"1"]].forEach(p=>{
      const x=LX(p[0]);
      s+=sLine(x, LY-12, x, LY+12, C.ink, 2.6);
      s+=sTxt(x, LY+30, p[1], {size:19, fill:C.ink});
    });
    if(L<=12 && L>1){
      for(let k=1;k<L;k++) s+=sFrac(LX(k/L), LY+24, k, L, L > 10 ? 13 : 15, C.muted);
    }

    (marks||[]).forEach(m=>{
      const x=LX(m.v);
      s+=sLine(x, LY-21, x, LY+13, m.colour, 2.6, m.dashed?"5 4":null);
      s+='<path d="M '+(x-6)+' '+(LY-21)+' L '+(x+6)+' '+(LY-21)+' L '+x+' '+(LY-9)+' z" fill="'+m.colour+'" stroke="#fff" stroke-width="1"/>';
      s+='<circle cx="'+x+'" cy="'+LY+'" r="4" fill="'+m.colour+'" stroke="#fff" stroke-width="1.4"/>';
      if(m.label) s+=sTxt(x, LY-25, m.label, {size:13, fill:m.colour, family:"var(--uiFont)", weight:"1000"});
    });
    return s+'</svg>';
  }

  /* ===================== the level ladder ===================== */
  const LEVELS = {
    sweet:  { label:"Sweet",  badge:"sweet",  grids:[4,5,8,10,12,16,20], line:d=>d },
    mild:   { label:"Mild",   badge:"mild",   grids:[20,50,100],         line:()=>10 },
    medium: { label:"Medium", badge:"medium", grids:[20,25,50,100],      line:d=>pick([4,5,10].filter(L=>L!==d)) },
    spicy:  { label:"Spicy",  badge:"spicy",  grids:[3,6,8,9,12,16],     line:()=>2 }
  };
  const ORDER=["sweet","mild","medium","spicy"];

  function pickNum(d, level){
    const lo = (level==="sweet") ? 2 : 1;
    let n = lo + Math.floor(Math.random()*(d-lo));
    if(n>=d) n=d-1;
    return n;
  }

  function makeQ(level, kind){
    const L=LEVELS[level];
    const d=pick(L.grids);
    const n=pickNum(d, level);
    const q={ level, badge:L.badge, kind, d, n, lineDen:L.line(d) };
    if(kind==="compare"){
      let d2=pick(L.grids.filter(x=>x!==d)); if(d2===undefined) d2=d;
      let n2=pickNum(d2, level), guard=0;
      while(guard++<30 && Math.abs(n2/d2 - n/d) < 0.06) n2=pickNum(d2, level);
      q.d2=d2; q.n2=n2;
    }
    return q;
  }

  /* ===================== the misconceptions ===================== */
  const REASONS = [
    { den:4, text:"Ari says <b>25/100 is bigger than 1/4</b>, because 25 is bigger than 1. Mark both on the number line. Is Ari right? Explain what Ari has misunderstood.",
      key:"They are the SAME number — one point. 25/100 regroups into 4 equal groups of 25, so it is 1/4. Ari compared the counts of pieces instead of the size of the pieces." },
    { den:5, text:"Bo says <b>a fraction is a piece of a shape</b>, so it cannot be a number on a number line. Use a grid and the line to argue against Bo.",
      key:"The shaded parts of the grid can be laid end to end to make a length — a distance from 0. That distance is one point on the line, so the fraction IS a number." },
    { den:10, text:"Cass shaded <b>3 squares of a 10-grid</b> and <b>3 squares of a 100-grid</b> and said both are the same fraction. Mark both on the line. Is Cass right?",
      key:"No. 3/10 and 3/100 have the same COUNT but different sized parts, so they land at different points. 3/100 is much closer to 0." },
    { den:10, text:"Dev says there is <b>no number between 4/10 and 5/10</b>, because the ticks are next to each other. Is Dev right? Give a number that is between them.",
      key:"Dev is wrong. Cutting the whole into more parts finds numbers in between — e.g. 45/100 (0.45) sits exactly halfway. Between any two fractions there are infinitely many more." },
    { den:3, text:"Eve says <b>1/3 is not really a number</b>, because its decimal 0.333… never stops. Mark 1/3 on the line. Is Eve right?",
      key:"Eve is wrong. 1/3 is one exact point — one third of the way from 0 to 1. It is only the DECIMAL NAME that never stops, not the number." },
    { den:8, text:"Fin says <b>the bigger the denominator, the smaller the fraction</b>. Is Fin always right? Test it with 3/4 and 5/8 on the line.",
      key:"Not always. The rule only holds when the NUMERATORS match (1/4 > 1/8). Here 3/4 = 0.75 is bigger than 5/8 = 0.625, even though 8 > 4." },
    { den:10, text:"Gia says <b>0.7 and 7/100 are the same</b>, because they both have a 7. Mark both on the line. What has Gia missed?",
      key:"0.7 is 7 TENTHS = 70/100; 7/100 is seven hundredths. They land far apart. The digit matters less than the size of the part it counts." },
    { den:10, text:"Hal shaded <b>half of a 100-grid</b> and wrote 50/100. His partner wrote 1/2. Their teacher marked <b>both correct</b>. Explain how both can be right.",
      key:"They are two names for one point. 50/100 counts hundredths; 1/2 counts halves; both measure the same distance from 0, so both are correct." }
  ];

  /* ===================== section copy ===================== */
  const SECTIONS = {
    place:   { title:"Write the fraction that is shaded, then <b>mark that number</b> on the number line.",
               hint:"Watch the line — it is not always cut into the same parts as the grid." },
    reverse: { title:"The point is already marked. <b>Shade the grid</b> to match it, then write the fraction.",
               hint:"Count the parts on the line first, then work out how many grid squares that is." },
    name:    { title:"One number, four names. Read the grid, then <b>complete every column</b>.",
               hint:"" },
    compare: { title:"Mark <b>A</b> and <b>B</b> on the line, then write &lt;, &gt; or = in the box.",
               hint:"Whichever sits further right is the larger number." }
  };
  const SEC_LETTER = ["A","B","C","D","E","F"];

  function rowHTML(q, key, D){
    const num='<span class="qNum '+q.badge+'">'+q.idx+'</span>';

    if(q.kind==="compare"){
      const v1=q.n/q.d, v2=q.n2/q.d2;
      const sym = Math.abs(v1-v2)<1e-12 ? "=" : (v1>v2 ? "&gt;" : "&lt;");
      const marks = key ? [ {v:v1,colour:C.target,label:"A"}, {v:v2,colour:C.teal,label:"B",dashed:true} ] : [];
      return '<div class="qRow cmp">'+num
        + '<div class="cellGrid">'+gridSVG(q.d,q.n,D.cmpGrid)+'<span class="gridTag">A</span></div>'
        + '<div class="cellGrid">'+gridSVG(q.d2,q.n2,D.cmpGrid)+'<span class="gridTag">B</span></div>'
        + '<div class="cellAns"><span class="ansLabel">A</span>'
        +   (key?'<span class="ansBox sm key">'+sym+'</span>':'<span class="ansBox sm"></span>')
        +   '<span class="ansLabel">B</span></div>'
        + '<div class="cellLine">'+lineSVG(q.lineDen,marks)+'</div>'
        + '</div>';
    }

    if(q.kind==="reverse"){
      const marks=[{ v:q.n/q.d, colour:C.target }];
      return '<div class="qRow">'+num
        + '<div class="cellGrid">'+gridSVG(q.d, key?q.n:0, D.grid, key?"#86efac":null)+'</div>'
        + '<div class="cellAns"><span class="ansLabel">=</span>'
        +   (key?'<span class="ansBox key">'+fracHTML(q.n,q.d)+'</span>':'<span class="ansBox"></span>')
        +   '</div>'
        + '<div class="cellLine">'+lineSVG(q.lineDen,marks)+'</div>'
        + '</div>';
    }

    // place
    const marks = key ? [{ v:q.n/q.d, colour:C.green }] : [];
    return '<div class="qRow">'+num
      + '<div class="cellGrid">'+gridSVG(q.d,q.n,D.grid)+'</div>'
      + '<div class="cellAns"><span class="ansLabel">=</span>'
      +   (key?'<span class="ansBox key">'+fracHTML(q.n,q.d)+'</span>':'<span class="ansBox"></span>')
      +   '</div>'
      + '<div class="cellLine">'+lineSVG(q.lineDen,marks)+'</div>'
      + '</div>';
  }

  function nameTableHTML(qs, key, D){
    const simp=OPT.simp, pct=OPT.pct;
    let cols='<tr><th></th><th>Grid</th><th>Fraction shaded</th>';
    if(simp) cols+='<th>Simplest form</th>';
    cols+='<th>Decimal</th>';
    if(pct)  cols+='<th>Percentage</th>';
    cols+='</tr>';
    const cell=html=>key?'<td class="val key">'+html+'</td>':'<td class="val"></td>';
    let body='';
    qs.forEach(q=>{
      const r=reduce(q.n,q.d);
      body+='<tr><td class="numCell"><span class="qNum '+q.badge+'" style="display:inline-flex">'+q.idx+'</span></td>'
        + '<td class="gridCell"><div>'+gridSVG(q.d,q.n,D.nameGrid)+'</div></td>'
        + cell(fracHTML(q.n,q.d));
      if(simp) body+=cell(fracHTML(r.n,r.d));
      body+=cell(decHTML(q.n,q.d));
      if(pct)  body+=cell(pctHTML(q.n,q.d));
      body+='</tr>';
    });
    return '<table class="nameTable">'+cols+body+'</table>';
  }

