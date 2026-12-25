# per question type: is any one picture drawn at a very different size or shape from the others? (a point far outside the graph makes the picture shrink)
from base import *
N=int(sys.argv[1]); pat=sys.argv[2] if len(sys.argv)>2 else ''
JS=r"""([N])=>{const out={};
 for(const t of MMTQ._bank().types){const L=[];for(let i=0;i<N;i++){let q;try{q=t.gen();q.type=t.id;q.label=t.label;MMTQ._show(q)}catch(e){continue}
  const dh=document.getElementById('qDiagram');if(dh.hidden)continue;const s=[...dh.querySelectorAll('svg')].filter(s=>!s.parentElement.closest('svg'));if(s.length!==1)continue;const v=(s[0].getAttribute('viewBox')||'').split(/[ ,]+/).map(Number);if(v.length<4)continue;
  // biggest empty band across or down the picture, as a share of it
  const B=[...s[0].querySelectorAll('path,line,rect,circle,polygon,polyline,ellipse,text')].map(e=>{try{const b=e.getBoundingClientRect();return b.width||b.height?b:null}catch(_){return null}}).filter(Boolean);const R=s[0].getBoundingClientRect();
  const gap=(a,b,lo,hi)=>{const I=B.filter(x=>(x[b]-x[a])<.95*(hi-lo)).map(x=>[x[a],x[b]]).sort((x,y)=>x[0]-y[0]);let e=I.length?I[0][1]:lo,g=0;for(const [p,q] of I){if(p>e)g=Math.max(g,p-e);e=Math.max(e,q)}return g/(hi-lo)};
  L.push([+(v[2]).toFixed(0),+(v[3]).toFixed(0),+gap('left','right',R.left,R.right).toFixed(2),+gap('top','bottom',R.top,R.bottom).toFixed(2),String(q.prompt).replace(/<[^>]+>/g,'').slice(0,90)])}
  if(L.length>3)out[t.id]=L}return out}"""
import statistics as st
with sync_playwright() as pw:
    b,c=ctx(pw); tot=0
    for f in Q:
        if pat and not re.search(pat,f): continue
        pg=c.new_page()
        try: open_(pg,f); pg.evaluate("()=>{const L=Object.keys(MMTQ._bank().levels||{basic:1});const l=L[L.length-1];const t=MMTQ._bank().types.filter(t=>(t.levels||[t.level]).includes(l));MMTQ._start(l,[t[0].id],5)}"); r=pg.evaluate(JS,[N])
        except Exception as e: print('ERR',f,str(e)[:150]); pg.close(); continue
        for t,L in r.items():
            tot+=len(L); mw,mh=st.median(x[0] for x in L),st.median(x[1] for x in L); mg,mv=st.median(x[2] for x in L),st.median(x[3] for x in L)
            odd=[x for x in L if x[0]>1.35*mw or x[1]>1.45*mh or x[2]>mg+.18 or x[3]>mv+.18]
            if odd and len(odd)<=len(L)*.34: print(f.replace('online-quizzes/',''),'·',t,len(odd),'/',len(L),'median',(mw,mh,mg,mv),odd[0])
        pg.close()
    b.close(); print('pictures',tot)
