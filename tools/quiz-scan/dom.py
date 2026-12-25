# draws questions of every type on the real page: missing or empty pictures, tiny or overlapping labels, things cut off, scrolling
from base import *
N=int(sys.argv[1]); W,H=int(sys.argv[2]),int(sys.argv[3]); pat=sys.argv[4] if len(sys.argv)>4 else ''
JS=r"""async([id,N])=>{const t=MMTQ._bank().types.find(t=>t.id===id),out=[];const card=document.getElementById('qCard'),dh=document.getElementById('qDiagram'),body=document.getElementById('qBody');
 document.querySelectorAll('.start,#startScreen').forEach(e=>{});
 const T=e=>(e.textContent||'').replace(/\s+/g,' ').trim();
 for(let i=0;i<N;i++){let q;try{q=t.gen()}catch(e){out.push(['gen '+e.message]);continue}q.type=t.id;q.label=t.label;
  const F=[];let P='';
  for(const ph of [0,1]){
   if(ph===0){try{MMTQ._show(q)}catch(e){F.push('show '+e.message);break}}
   else{try{MMTQ._state.recs[0]=null;document.getElementById('skipBtn').click()}catch(e){F.push('skip '+e.message)}}
   const tag=ph?' (after)':'';
   P=T(document.getElementById('qPrompt'));
   if(document.querySelector('#qCard .diagMissing'))F.push('PICTURE UNAVAILABLE'+tag);
   const ce=card.getBoundingClientRect();
   if(ph===0&&!dh.hidden){const S=[...dh.querySelectorAll('svg')].filter(s=>!s.parentElement.closest('svg'));if(!S.length&&!T(dh))F.push('picture box is empty');
     S.forEach(s=>{const r=s.getBoundingClientRect();if(r.width<40||r.height<24)F.push('picture tiny '+Math.round(r.width)+'x'+Math.round(r.height));
      const shapes=s.querySelectorAll('path,line,rect,circle,polygon,polyline,ellipse,text').length;if(shapes<2)F.push('picture has '+shapes+' parts');
      const m=s.getScreenCTM(),k=m?Math.hypot(m.a,m.b):1;const tx=[...s.querySelectorAll('text')].filter(e=>T(e)&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.05&&getComputedStyle(e).fill!=='none'&&getComputedStyle(e).fill!=='transparent'&&!/rgba\(0, 0, 0, 0\)/.test(getComputedStyle(e).fill));
      const bx=tx.map(e=>[e,e.getBoundingClientRect(),parseFloat(getComputedStyle(e).fontSize)*k,T(e)]);
      const small=bx.filter(b=>b[2]<9.5);if(small.length)F.push('small labels '+Math.min(...small.map(b=>b[2])).toFixed(1)+'px "'+small[0][3].slice(0,14)+'"');
      bx.forEach(b=>{if(/undefined|NaN|null|\[\[|\[object/.test(b[3]))F.push('junk label "'+b[3]+'"');if(b[1].left<r.left-3||b[1].right>r.right+3||b[1].top<r.top-3||b[1].bottom>r.bottom+3)F.push('label cut off "'+b[3].slice(0,16)+'"')});
      for(let a=0;a<bx.length;a++)for(let c=a+1;c<bx.length;c++){const A=bx[a][1],B=bx[c][1],ox=Math.min(A.right,B.right)-Math.max(A.left,B.left),oy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);const ha=A.height*.28,hb=B.height*.28;
        const oy2=Math.min(A.bottom-ha,B.bottom-hb)-Math.max(A.top+ha,B.top+hb);if(ox>2&&oy2>1.5){if(bx[a][3]===bx[c][3]&&Math.abs(A.left-B.left)<1&&Math.abs(A.top-B.top)<1)continue;F.push('labels overlap "'+bx[a][3].slice(0,12)+'" "'+bx[c][3].slice(0,12)+'"');}}
      })}
   if(/undefined|NaN|\[\[|\]\]|\[object|\$\{/.test(T(card)))F.push('junk on the card'+tag);
   if(document.documentElement.scrollWidth>innerWidth+1)F.push('page scrolls sideways '+(document.documentElement.scrollWidth-innerWidth)+tag);
   const o=document.documentElement.scrollHeight-innerHeight;if(innerWidth>900&&o>(ph?120:2))F.push('scrolls '+o+tag);
   card.querySelectorAll('table').forEach(tb=>{let p=tb.parentElement;while(p&&p!==card){const cs=getComputedStyle(p);if(p.scrollWidth>p.clientWidth+2&&/(auto|scroll|hidden)/.test(cs.overflowX)){F.push('table cut off '+(p.scrollWidth-p.clientWidth)+tag);break}p=p.parentElement}});
   card.querySelectorAll('.choice,.mRow,.ordTile,.inRow,#qPrompt,.feedback').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+3)F.push('cut off in .'+e.className.split(' ')[0]+' '+(e.scrollWidth-e.clientWidth)+tag);const r=e.getBoundingClientRect();if(e.offsetParent&&(r.right>ce.right+2||r.left<ce.left-2))F.push('past the card .'+e.className.split(' ')[0]+tag)});
   card.querySelectorAll('.choice svg').forEach(s=>{const r=s.getBoundingClientRect();if(r.width<24||r.height<10)F.push('option picture tiny '+Math.round(r.width)+'x'+Math.round(r.height))});
  }
  if(F.length)out.push([...new Set(F)].concat(['Q: '+P.slice(0,150)]));}
 return out}"""
import collections
if __name__=='__main__':
    res={}; K=collections.Counter(); n=0
    with sync_playwright() as pw:
        b,c=ctx(pw,W,H)
        for f in Q:
            if pat and not re.search(pat,f): continue
            pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200]))
            open_(pg,f); lv=pg.evaluate("()=>{const L=Object.keys(MMTQ._bank().levels||{basic:1});const l=L[L.length-1];const t=MMTQ._bank().types.filter(t=>(t.levels||[t.level]).includes(l));MMTQ._start(l,[t[0].id],5);return l}")
            pg.wait_for_timeout(120)
            for t in pg.evaluate("()=>MMTQ._bank().types.map(t=>t.id)"):
                try: r=pg.evaluate(JS,[t,N])
                except Exception as e: r=[['CRASH '+str(e)[:200]]]
                n+=N
                if r: res[f+'|'+t]=r
                for x in r:
                    for z in x:
                        if not z.startswith('Q: '): K[re.sub(r'[\d.]+|".*"','#',z)]+=1
            if er: print('PAGE ERROR',f,er[:3]); 
            pg.close()
        b.close()
    json.dump(res,open(f'{OUT}/dom_{W}{"_part" if pat else ""}.json','w'),ensure_ascii=False); print(n,'questions drawn',len(res),'types with something'); [print(v,k) for k,v in K.most_common()]
