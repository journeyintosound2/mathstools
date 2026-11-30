const VP = window.MMT_VP;
const { PATTERNS, SPICE_NAME, E } = VP;
const $ = id => document.getElementById(id);
const LINEAR = PATTERNS.filter(p=>!p.nonlinear);
const CHALLENGE = PATTERNS.filter(p=>p.nonlinear);
const LADDER = ['sweet','mild','medium','spicy'];
const STORE = 'mmt-vp-ws.v1';
const rnd = n => Math.floor(Math.random()*n);
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MM = 3.7795;   /* CSS px per mm, for measuring */
let BOXH = 30, STRIPH = 33;   /* drawing box and figure strip heights, mm (set per spacing) */


let O = {};
function keyFor(p){ return O.colour ? p.base : 'ink'; }
function emptyBox(){ return { minX:0, maxX:1, minY:-1, maxY:0, w:1, h:1 }; }

/* figures 1–3 side by side, at ONE scale, in a strip W mm wide and at most H mm tall */
function stripSVG(p, W, H){
  const ns=[1,2,3], figs=ns.map(n=>VP.figure(p,n)||[]), boxes=figs.map(f=>VP.boxOf(f)||emptyBox());
  const GAP=9, LAB=5.5, MINW=18;
  const sumW=boxes.reduce((t,b)=>t+b.w,0), maxH=Math.max(...boxes.map(b=>b.h));
  let s=Math.min(11, (W-GAP*2-4)/sumW, (H-LAB-2)/maxH);
  const slot = b => Math.max(b.w*s, MINW);
  const total = boxes.reduce((t,b)=>t+slot(b),0) + GAP*2;
  const h = maxH*s + LAB + 2;
  const svg = E('svg', { class:'strip', viewBox:`0 0 ${W} ${h.toFixed(2)}`, role:'img', 'aria-label':'Figures 1, 2 and 3' });
  let x=(W-total)/2;
  const base = maxH*s + 1, mid = (maxH*s)/2 + 1;
  figs.forEach((f,i)=>{
    const b=boxes[i], sw=slot(b), cx=x+sw/2;
    const tx = cx - b.w*s/2 - b.minX*s;
    const ty = p.align==='bottom' ? base - b.maxY*s : mid - (b.minY+b.maxY)/2*s;
    const g=E('g',{transform:`translate(${tx.toFixed(3)},${ty.toFixed(3)}) scale(${s.toFixed(4)})`},svg);
    VP.drawFigure(f,g,keyFor(p));
    const t=E('text',{x:cx.toFixed(2), y:(h-.6).toFixed(2), 'text-anchor':'middle', 'font-size':3.4},svg); t.textContent='Figure '+ns[i];
    if(i>0) E('line',{x1:(x-GAP/2).toFixed(2), x2:(x-GAP/2).toFixed(2), y1:0, y2:(h-1).toFixed(2), stroke:'#d1d5db', 'stroke-width':.35},svg);
    x+=sw+GAP;
  });
  return { svg, s };
}
/* one figure drawn to fit a box, no bigger than the strip's scale */
function figureSVG(p, n, Wmm, Hmm, sMax){
  const f = VP.figure(p,n);
  if(!f || !f.length) return null;
  const b = VP.boxOf(f);
  const s = Math.min(sMax, (Wmm-6)/b.w, (Hmm-8)/b.h);
  const w = b.w*s, h = b.h*s;
  const svg = E('svg', { viewBox:`0 0 ${w.toFixed(2)} ${h.toFixed(2)}`, width:`${w.toFixed(2)}mm`, height:`${h.toFixed(2)}mm` });
  const g = E('g',{transform:`translate(${(-b.minX*s).toFixed(3)},${(-b.minY*s).toFixed(3)}) scale(${s.toFixed(4)})`},svg);
  VP.drawFigure(f,g,keyFor(p));
  return svg;
}
let gridId=0;
function gridSVG(iso){
  const id='g'+(++gridId);
  const svg=E('svg',{class:'grid','aria-hidden':'true'});
  const defs=E('defs',{},svg);
  if(iso){
    const pat=E('pattern',{id, width:'8.66mm', height:'5mm', patternUnits:'userSpaceOnUse'},defs);
    /* user space in px: 1mm = 3.7795px */
    pat.setAttribute('width', 8.66*MM); pat.setAttribute('height', 5*MM);
    [[0,0],[4.33,2.5],[8.66,0],[0,5],[8.66,5]].forEach(([x,y])=>E('circle',{cx:x*MM, cy:y*MM, r:.9, fill:'#9ca3af'},pat));
  } else {
    const pat=E('pattern',{id, width:5*MM, height:5*MM, patternUnits:'userSpaceOnUse'},defs);
    E('circle',{cx:2.5*MM, cy:2.5*MM, r:.9, fill:'#9ca3af'},pat);
  }
  E('rect',{width:'100%', height:'100%', fill:`url(#${id})`},svg);
  return svg;
}

/* =====================================================================
   ONE QUESTION CARD (the student's, or the key's)
   ===================================================================== */
const isCube = p => VP.figure(p,1).some(e=>e.t==='cube');
function nounOf(p,c){ return c===1 ? p.noun[0] : p.noun[1]; }
function tableCols(){
  switch(O.tableCols){
    case '0-5': return [0,1,2,3,4,5];
    case '1-5,10': return [1,2,3,4,5,10];
    case '1-5,n': return [1,2,3,4,5,'n'];
    default: return [1,2,3,4,5];
  }
}
function zeroText(p){
  const f=VP.figure(p,0);
  if(f===null){
    if(!p.nonlinear){ const b=VP.intercept(p); return `It can’t be drawn: going back a step from figure 1 would leave ${b} ${p.noun[1]}.`; }
    return 'It can’t be drawn — there is no figure before figure 1.';
  }
  const c=VP.countOf(p,0);
  if(c===0) return `Figure 0 is empty: 0 ${p.noun[1]}.`;
  return `${c} ${nounOf(p,c)} — the part that is always there.`;
}
function ruleWords(p){
  if(p.nonlinear) return `${p.ways[0]}.`;
  const m=VP.slope(p);
  return `${p.ways[0]}. It grows by ${m} ${nounOf(p,m)} each time.`;
}

function buildCard(q, idx, key, W){
  const p=q.p, chal=!!p.nonlinear;
  const card=document.createElement('div'); card.className='qCard';
  const top=document.createElement('div'); top.className='qTop';
  top.innerHTML=`<span class="qNum ${p.spice}">${idx}</span><span class="qHead">Count the ${p.noun[1]}${chal?' ★':''}</span>`;
  card.appendChild(top);
  const st=stripSVG(p, W, STRIPH);
  card.appendChild(st.svg);
  if(p.credit){ const c=document.createElement('div'); c.className='credit'; c.textContent=p.credit; card.appendChild(c); }

  const parts=[];   /* {span, node} */
  let letter=0;
  const L = () => String.fromCharCode(97 + letter++) + ')';
  const pq = (txt) => { const d=document.createElement('div'); d.className='pq'; d.innerHTML=`<span class="lt">${L()}</span><span>${txt}</span>`; return d; };
  const part = (span, ...kids) => { const d=document.createElement('div'); d.className='part'+(span===2?' span2':''); kids.forEach(k=>k&&d.appendChild(k)); parts.push({span, node:d}); return d; };
  const lines = (n) => { const d=document.createElement('div'); d.className='lines'; d.style.height=(n*6.6+.3)+'mm'; return d; };
  const keyText = (html) => { const d=document.createElement('div'); d.className='keyText'; d.innerHTML=html; return d; };
  const drawBox = (n, cap) => {
    const d=document.createElement('div'); d.className='vpDraw'; d.style.height=BOXH+'mm';
    if(O.grid) d.appendChild(gridSVG(isCube(p)));
    const c=document.createElement('span'); c.className='cap'; c.textContent=cap; d.appendChild(c);
    if(key){
      const a=document.createElement('div'); a.className='ans';
      const svg=figureSVG(p, n, (W-3)/2, BOXH, st.s);
      if(svg) a.appendChild(svg); else { const t=document.createElement('div'); t.className='keyText'; t.style.margin='0 6mm'; t.textContent=zeroText(p); a.appendChild(t); }
      d.appendChild(a);
    }
    return d;
  };

  if(O.describe){
    part(1, pq('Describe how the pattern is changing.'), key ? keyText(`<b>One way:</b> ${esc(ruleWords(p))}`) : lines(O.next||O.zero ? Math.max(2, Math.round((BOXH - 3) / 6.6)) : 3));
  }
  if(O.next) part(1, pq(`Draw figure 4.`), drawBox(4, 'Figure 4'));
  if(O.zero){
    const d = part(1, pq('Go backwards. Draw figure 0.'), drawBox(0, 'Figure 0'));
    if(key && VP.figure(p,0) && VP.figure(p,0).length) d.appendChild(keyText(esc(zeroText(p))));
  }
  if(O.table){
    const cols=tableCols();
    const t=document.createElement('table'); t.className='vt';
    const nm = p.noun[1].charAt(0).toUpperCase()+p.noun[1].slice(1);
    let h=`<tr><th class="rowHead">Figure number</th>${cols.map(c=>`<th>${c==='n'?'<i style="font-family:var(--mathFont)">n</i>':c}</th>`).join('')}</tr>`;
    h+=`<tr><th class="rowHead">Number of ${p.noun[1]}</th>${cols.map(c=>{
      if(!key) return '<td></td>';
      if(c==='n') return `<td style="font-family:var(--mathFont)">${esc(VP.ruleOf(p))}</td>`;
      const v=VP.countOf(p,c); return `<td>${v==null?'—':v}</td>`;
    }).join('')}</tr>`;
    t.innerHTML=h;
    part(2, pq('Fill in the table.'), t);
  }
  if(O.predict){
    const n = O.pred==='rand' ? q.pred : Number(O.pred);
    const c = VP.countOf(p,n);
    const al=document.createElement('div'); al.className='ansLine';
    al.innerHTML = key ? `<span class="keyBlank">${c}</span><span>${esc(nounOf(p,c))}</span>`
                       : `<span class="blank sm"></span><span>${esc(p.noun[1])}, because</span><span class="blank" style="flex:1"></span>`;
    part(1, pq(`How many ${esc(p.noun[1])} will be in figure ${n}?`), al, key ? null : lines(1));
  }
  if(O.back){
    const k=q.back, c=VP.countOf(p,k);
    const al=document.createElement('div'); al.className='ansLine';
    al.innerHTML = key ? `<span>Figure</span><span class="keyBlank">${k}</span>` : `<span>Figure</span><span class="blank sm"></span>`;
    part(1, pq(`Which figure has ${c} ${esc(nounOf(p,c))}?`), al, key ? null : lines(1));
  }
  if(O.rule){
    const nounCap = p.noun[1].charAt(0).toUpperCase() + p.noun[1].slice(1);
    let body;
    if(chal){
      body = document.createElement('div'); body.className='rule';
      body.innerHTML = key ? `<span>${esc(nounCap)} =</span><span class="key">${esc(p.rule)}</span>` : `<span>★ Challenge: can you find a rule?</span><span class="blank lg"></span>`;
      if(!key){ const w=document.createElement('div'); w.appendChild(body); w.appendChild(lines(1)); body=w; }
    } else if(O.ruleMode==='scaffold'){
      body=document.createElement('div'); body.className='rule';
      body.innerHTML = key
        ? `<span>${esc(nounCap)} =</span><span class="keyBlank">${VP.slope(p)}</span><span>× figure number ${VP.intercept(p)<0?'−':'+'}</span><span class="keyBlank">${Math.abs(VP.intercept(p))}</span>`
        : `<span>${esc(nounCap)} =</span><span class="blank sm"></span><span>× figure number +</span><span class="blank sm"></span>`;
    } else if(O.ruleMode==='both'){
      body=document.createElement('div');
      if(key) body.appendChild(keyText(`<b>In words:</b> ${esc(nounCap.toLowerCase())} = ${VP.slope(p)} × the figure number ${VP.intercept(p)<0?'−':'+'} ${Math.abs(VP.intercept(p))}<br><b>In symbols:</b> <span style="font-family:var(--mathFont)">${esc(VP.ruleOf(p))}</span>`));
      else { const a=document.createElement('div'); a.className='ansLine'; a.innerHTML='<span>In words:</span>'; body.appendChild(a); body.appendChild(lines(2));
             const b=document.createElement('div'); b.className='rule'; b.innerHTML='<span>In symbols:</span><span class="blank lg"></span>'; body.appendChild(b); }
    } else {
      body=document.createElement('div'); body.className='rule';
      body.innerHTML = key ? `<span>Rule:</span><span class="key">${esc(nounCap)} = ${esc(VP.ruleOf(p))}</span>` : `<span>Rule:</span><span class="blank lg" style="flex:1"></span>`;
    }
    const nt = document.createElement('div');
    nt.innerHTML = key && !chal && O.ruleMode!=='both' ? `<div class="keyText" style="margin-top:1mm">${esc(nounCap)} = <span style="font-family:var(--mathFont)">${esc(VP.ruleOf(p))}</span>, where <i>n</i> is the figure number.</div>` : '';
    part(O.ruleMode==='both' && !chal ? 2 : 1, pq(chal ? 'Write a rule for the number of '+esc(p.noun[1])+' in any figure.' : 'Write a rule for the number of '+esc(p.noun[1])+' in figure <i>n</i>.'), body, nt.firstChild);
  }
  if(O.see){
    part(2, pq('How do you see it growing? Colour or circle the groups on figures 1, 2 and 3.'), key ? keyText(esc(p.ways.join('  •  '))) : null);
  }

  /* a lone half-width part at the end of a row takes the whole row */
  for(let i=0;i<parts.length;i++){
    const cur=parts[i];
    if(cur.span!==1) continue;
    const nxt=parts[i+1];
    if(!nxt || nxt.span===2){ cur.node.classList.add('span2'); cur.span=2; }
    else i++;   /* this one and the next share a row */
  }
  if(parts.length){
    const grid=document.createElement('div'); grid.className='parts';
    parts.forEach(pt=>grid.appendChild(pt.node));
    card.appendChild(grid);
  }
  return card;
}


function thumb(p){
  const svg = E('svg', { viewBox:'0 0 160 60', role:'img', 'aria-label':p.name });
  const figs=[1,2,3].map(n=>VP.figure(p,n)||[]), boxes=figs.map(f=>VP.boxOf(f)||{minX:0,maxX:1,minY:-1,maxY:0,w:1,h:1});
  const GAP=10, sumW=boxes.reduce((t,b)=>t+b.w,0), maxH=Math.max(...boxes.map(b=>b.h));
  const s=Math.min(9, (156-2*GAP)/sumW, 52/maxH);
  let x=(160-(sumW*s+2*GAP))/2;
  figs.forEach((f,i)=>{ const b=boxes[i];
    const ty = p.align==='bottom' ? 56 - b.maxY*s : 30 - (b.minY+b.maxY)/2*s;
    const g=E('g',{transform:`translate(${x-b.minX*s},${ty}) scale(${s})`},svg);
    VP.drawFigure(f,g,p.base); x+=b.w*s+GAP; });
  svg.querySelectorAll('.shp,.cf,.deco').forEach(e=>e.setAttribute('stroke-width', .8));
  return svg;
}
