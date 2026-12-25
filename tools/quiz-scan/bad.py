# types wrong answers near the right one: none may be marked right
from base import *
N=int(sys.argv[1]); pat=sys.argv[2] if len(sys.argv)>2 else ''
JS=r"""([N])=>{const out=[];const C=MMTQ.core;let n=0;
 for(const t of MMTQ._bank().types)for(let i=0;i<N;i++){let q;try{q=MMTQ._polish(Object.assign(t.gen(),{type:t.id,label:t.label}))}catch(e){continue}
  const qs=q.mode==='multi'?q.fields.map(f=>f.q):[q];
  for(const f of qs){const bad=[];const m=f.mode;
   if(m==='num'&&typeof f.value==='number'){const v=f.value,d=f.dp!=null?Math.pow(10,-f.dp):1;bad.push(v+ (Number.isInteger(v)?1:3*d),v*10,v/10,-v,v+100,v- (Number.isInteger(v)?1:3*d))}
   else if(m==='frac'&&f.d){bad.push((f.n+1)+'/'+f.d,f.n+'/'+(f.d+1),f.d+'/'+f.n,-f.n+'/'+f.d)}
   else if(m==='ratio'&&f.parts){bad.push(f.parts.slice().reverse().join(':'),f.parts.map((p,i)=>i?p:p+1).join(':'))}
   else if(m==='expr'){bad.push('('+f.expr+')+1','2*('+f.expr+')','-('+f.expr+')',String(f.expr).replace(/\d+/,x=>+x+1))}
   else if(m==='eqn'){bad.push(f.eqn+'+1',String(f.eqn).replace(/\d+(?!.*\d)/,x=>+x+1))}
   else if(m==='set'){bad.push(f.values[0]+', 999',f.values.map(v=>'('+v+')+1').join(', '));if(f.values.length>1)bad.push(f.values[0])}
   else if(m==='ineq'){bad.push(f.v+' '+({'<':'>','>':'<','≤':'≥','≥':'≤'})[f.op]+' '+f.value,f.v+' '+f.op+' '+(f.value+1),f.v+' '+({'<':'≤','>':'≥','≤':'<','≥':'>'})[f.op]+' '+f.value)}
   else if(m==='coord'){const p=f.point||[f.x,f.y];if(p[0]!=null&&p[0]!==p[1])bad.push('('+p[1]+','+p[0]+')','('+p[0]+','+(p[1]+1)+')')}
   else if(m==='time'){bad.push(((f.h+1)%24)+':'+String(f.m).padStart(2,'0')+(f.fmt==='12'?(f.h+1)%24>=12?' pm':' am':''));if(f.fmt==='12')bad.push(((f.h%12)||12)+':'+String(f.m).padStart(2,'0')+(f.h>=12?' am':' pm'))}
   else if(m==='mono'&&f.factors){const k=Object.keys(f.factors)[0];if(k)bad.push(Object.entries(f.factors).map(([b,e],i)=>b+'^'+(e+(i?0:1))).join(' × '))}
   else continue;
   for(const x of bad){n++;let r;try{r=C.check(f,String(x))}catch(e){out.push([t.id,'THROWS '+m+' "'+x+'" '+e.message,q.prompt]);continue}
    if(r.ok)out.push([t.id,'ACCEPTED ['+m+'] "'+x+'" for '+(f.expr||f.eqn||(f.values||[]).join(',')||f.value||(f.n+'/'+f.d))+' dp'+f.dp+' tol'+f.tol+' '+JSON.stringify(f.alts||null),q.prompt])}}}
 return [n,out]}"""
import collections; tot=0; seen=collections.Counter()
with sync_playwright() as pw:
    b,c=ctx(pw)
    for f in Q:
        if pat and not re.search(pat,f): continue
        pg=c.new_page()
        try: open_(pg,f); n,o=pg.evaluate(JS,[N])
        except Exception as e: print('ERR',f,str(e)[:200]); pg.close(); continue
        tot+=n
        for r in o:
            k=(f,r[0]); seen[k]+=1
            if seen[k]<=2: print(f.replace('online-quizzes/',''),'·',r[0],'·',r[1][:200],'·',re.sub('<[^>]+>','',str(r[2]))[:120])
        pg.close()
    b.close()
print('wrong answers typed',tot); print(len(seen),'kinds')
