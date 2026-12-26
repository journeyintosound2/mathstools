# choices that are pictures (lettered graphs, or a picture on each button): are two of them the same? python3 same.py 300 [pages]
from base import *
N=int(sys.argv[1]); pat=sys.argv[2] if len(sys.argv)>2 else ''
JS=r"""N=>{const out={};const h=document.createElement('div');h.style.cssText='position:absolute;left:-3000px;width:900px';document.body.appendChild(h);
 const lists=(o,d=0)=>{const L=[];if(!o||typeof o!=='object'||d>3)return L;for(const k in o){const v=o[k];if(Array.isArray(v)&&v.length>=2&&v.length<=6&&v.every(x=>x&&typeof x==='object'&&!Array.isArray(x)))L.push([o,k,v]);if(v&&typeof v==='object')L.push(...lists(v,d+1))}return L};
 const strip=x=>JSON.stringify(x,(k,v)=>/^(label|option|letter|name|id)$/.test(k)?undefined:k==='roots'&&Array.isArray(v)?v.slice().sort((a,b)=>a-b):Object.is(v,-0)?0:v);
 for(const t of MMTQ._bank().types){let n=0,bad=0,ex='';for(let i=0;i<N;i++){let q;try{q=t.gen()}catch(e){continue}
   const pic=(q.options||[]).filter(o=>/<svg/.test(o)).map(o=>String(o).replace(/(id|clip-path)="[^"]*"/g,''));
   if(pic.length>1){n++;if(new Set(pic).size<pic.length){bad++;ex='same option picture | '+String(q.prompt).replace(/<[^>]*>/g,'').slice(0,80)}}
   const c=q.diagram&&q.diagram.config;if(!c||q.mode!=='mc'||!(q.options||[]).every(o=>/^(\w+ )?[A-F]$/.test(String(o).replace(/<[^>]*>/g,'').trim())))continue;n++;
   for(const [o,k,v] of lists(c)){if(v.length!==q.options.length)continue;const s=v.map(strip);if(new Set(s).size<s.length&&s.some(x=>x.length>12)){bad++;ex=k+' | '+String(q.prompt).replace(/<[^>]*>/g,'').slice(0,80)+' | '+s[0].slice(0,120)}}}
  if(n)out[t.id]=[n,bad,ex]}
 return out}"""
with sync_playwright() as pw:
    b,c=ctx(pw,1366,768); tot=0; T=0
    for f in [x for x in Q if re.search(pat,x)]:
        pg=c.new_page(); open_(pg,f); r=pg.evaluate(JS,N); pg.close()
        for t,(n,bad,ex) in r.items():
            T+=1; tot+=n
            if bad: print(f.split('/')[-1],t,n,bad,ex)
    b.close(); print(T,'types',tot,'questions with lettered or picture choices')
