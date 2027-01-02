"""Where is the right answer? Every kind of question, many times (2 January 2027). Port 8779, then: python3 balance.py 24"""
import collections
import json, sys, glob, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
PAGES = sorted(os.path.relpath(f, ROOT) for f in glob.glob(ROOT + "/interactive-tools/**/*.html", recursive=True) if "const abcOf = " in open(f, encoding="utf8").read())
from playwright.sync_api import sync_playwright
F=PAGES
JS=r'''([N])=>{const k=Object.keys(window).find(k=>/^__\w+__$/.test(k)&&window[k]&&window[k].makeQ),A=window[k],S=A.S,c={}; const lv=S.set.lev!=null?['lev',['sweet','mild','medium','spicy']]:S.set.lvl!=null?['lvl',['a','b','c']]:null;
 for(let tab=1;tab<=8;tab++)for(let i=0;i<N;i++){let q; try{S.set.tab=tab; if(lv)S.set[lv[0]]=lv[1][i%lv[1].length]; q=A.makeQ(tab,S.set); if(!q)break; A.setQuestion(q);}catch(e){break;} A.ST.forEach(s=>{const a=s.ask; if(!a||!a.opts||a.opts.length<2||a.hold||(a.also||[]).length)return; const p=a.opts.findIndex(z=>z[0]===a.ok); if(p>=0){const k=a.opts.length+':'+p; c[k]=(c[k]||0)+1;}});}
 return c;}'''
T=collections.Counter(); per={}
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':1366,'height':768},service_workers='block',reduced_motion='reduce'); c.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    for f in F:
        g=c.new_page(); g.goto('http://127.0.0.1:8779/'+f,wait_until='load'); g.wait_for_timeout(120)
        try: r=g.evaluate(JS,[int(sys.argv[1])])
        except Exception as e: r={}; print(f,str(e)[:80])
        for k,v in r.items(): T[k]+=v
        per[f.split('/')[-2]]=r; g.close()
    b.close()
for n in '2345':
    t=sum(v for k,v in T.items() if k[0]==n)
    if t: print(n,'choices',t,[f"{100*T.get(f'{n}:{i}',0)/t:.0f}%" for i in range(int(n))])
for n,r in per.items():
    t=sum(v for k,v in r.items() if k[0]=='3')
    if t>60:
        m=max(r.get(f'3:{i}',0) for i in range(3))/t
        if m>.5: print('uneven',n,t,[round(100*r.get(f'3:{i}',0)/t) for i in range(3)])
