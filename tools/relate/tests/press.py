"""Press a wrong choice on every kind of question, then ask for the answer (2 January 2027).
   Serve the repo root on port 8779, then: python3 press.py PART OF N WIDTH HEIGHT [tool,tool]   ·   python3 press.py 0 1 4 1366 768
   LEAK lines are words that are on both the wrong picture and the right one: read them, they are mostly fine."""
import json, sys, glob, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
PAGES = sorted(os.path.relpath(f, ROOT) for f in glob.glob(ROOT + "/interactive-tools/**/*.html", recursive=True) if "const abcOf = " in open(f, encoding="utf8").read())
from playwright.sync_api import sync_playwright
part,of,N,W,H=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); only=sys.argv[6].split(',') if len(sys.argv)>6 else None
F=PAGES
F=[f for f in F if f.split('/')[-2] in only] if only else F[part::of]
JS=r'''async ([N])=>{const k=Object.keys(window).find(k=>/^__\w+__$/.test(k)&&window[k]&&window[k].makeQ),A=window[k],S=A.S,bad=[],seen=new Set(),leak=[]; let n=0,labs={};
 const $=s=>document.querySelector(s), tick=()=>new Promise(r=>setTimeout(r,0));
 const lv=S.set.lev!=null?['lev',['sweet','mild','medium','spicy']]:S.set.lvl!=null?['lvl',['a','b','c']]:null;
 for(const t of ['pred','tem','what'])if(t in S.set&&typeof S.set[t]==='boolean')S.set[t]=true;
 const txt=()=>{const a=[...document.querySelectorAll('#board text')].map(t=>t.textContent.trim()).filter(Boolean); return a;}, svg=()=>$('#board').innerHTML, work=()=>[...document.querySelectorAll('#workIn .wl')].filter(e=>+getComputedStyle(e).opacity>.3&&getComputedStyle(e).visibility!=='hidden').map(e=>e.textContent.trim());
 const go=i=>{S.step=i;S.pr=1;S.tw=null;S.run=null;if(A.REST)A.REST.clear();A.draw();};
 const over=()=>{const r=[]; const w=$('#boardWrap').getBoundingClientRect(); document.querySelectorAll('#bOv .ov').forEach(v=>{ if(+getComputedStyle(v).opacity<.5)return; const b=v.getBoundingClientRect(); if(b.bottom>w.bottom+2||b.right>w.right+2||b.left<w.left-2)r.push('card '+Math.round(b.bottom-w.bottom)+'/'+Math.round(b.right-w.right)); v.querySelectorAll('.ovChip').forEach(c=>{ if(c.scrollWidth>c.clientWidth+2&&!/ (ok|no)( |$)/.test(" "+c.className))r.push('chip wide '+c.textContent.slice(0,20)); const s=c.querySelector('span'); if(s&&s.getBoundingClientRect().right>c.getBoundingClientRect().right+1)r.push('words out '+c.textContent.slice(0,20)); }); }); return r;};
 for(let tab=1;tab<=8;tab++){ for(let i=0;i<N;i++){ let q=null; try{ S.set.tab=tab; if(lv)S.set[lv[0]]=lv[1][i%lv[1].length]; q=A.makeQ(tab,S.set); if(!q)break; if(A.okQ&&!A.okQ(q).ok)continue; A.setQuestion(q);}catch(e){break;}
   for(let j=1;j<A.ST.length;j++){ const s=A.ST[j],a=s.ask; if(!a||!a.opts||a.opts.length<2)continue; const key=tab+s.id+a.opts.map(z=>z[1].replace(/<[^>]+>|[\d½.−-]/g,'').slice(0,12)).join('|'); if(seen.has(key))continue; seen.add(key); n++;
     go(j); await tick(); const id=`${tab}${s.id}`, chips=()=>[...document.querySelectorAll('#bOv .ovChip[data-act=vote]')], c0=chips();
     if(c0.length!==a.opts.length){ bad.push([id,'chips shown '+c0.length+' of '+a.opts.length]); continue; }
     const L=c0.map(c=>c.dataset.l||(c.querySelector('b')||{}).textContent||''); labs[L.join('')]=(labs[L.join('')]||0)+1; if(new Set(L).size!==L.length)bad.push([id,'letters '+L]);
     const o0=over(); if(o0.length)bad.push([id,'before: '+o0.slice(0,2).join('; ')]);
     if(a.hold||s.put||s.slide){ continue; }
     const ok=[a.ok,...(a.also||[])].map(String), wrong=a.opts.map(z=>z[0]).filter(v=>!ok.includes(v)&&!(a.may||[]).includes(v)); if(!wrong.length)continue; if(wrong.length===a.opts.length){bad.push([id,'no right choice']);continue;}
     const t0=txt(),w0=work(),g0=svg(); c0.find(c=>c.dataset.v===wrong[0]).click(); await tick(); S.run=null; if(A.RV)try{A.RV.t=1}catch(e){} A.draw(); await tick();
     const c1=chips(),t1=txt(),w1=work(),g1=svg(); if(S.votes[s.id]!=null)bad.push([id,'answered']); if(c1.some(c=>c.classList.contains('ok')))bad.push([id,'right one lit']); if(c1.filter(c=>c.classList.contains('no')).length!==1)bad.push([id,'not marked']);
     const say=($('#bOv .vSay:not(.ask)')||$('#bHint .hw')||{}).textContent||''; if(!say&&a.why&&a.why[wrong[0]])bad.push([id,'no reply']);
     const sb=[...document.querySelectorAll('[data-act=showans]')].filter(b=>b.offsetWidth>0&&b.closest('.ov,#bHint')); const want=a.opts.length>2; if(!!sb.length!==want)bad.push([id,'show button '+sb.length+' want '+want]);
     const o1=over(); if(o1.length)bad.push([id,'after: '+o1.slice(0,2).join('; ')]);
     if(sb.length)sb[0].click(); else chips().find(c=>c.dataset.v===String(a.ok)).click(); await tick(); S.run=null; if(A.RV)try{A.RV.t=1}catch(e){} A.draw(); await tick();
     const c2=chips(); if(String(S.votes[s.id])!==String(a.ok))bad.push([id,'answer not out']); if(c2.length&&!c2.some(c=>c.classList.contains('ok')))bad.push([id,'right one not lit']); if(c2.length&&!c2.some(c=>c.classList.contains('no')))bad.push([id,'wrong one forgotten']); if(document.querySelector('#bOv [data-act=showans]'))bad.push([id,'button still there']);
     const t2=txt(),w2=work(),g2=svg(); const add=(x,y)=>x.filter(t=>!y.includes(t)); const sh=add(t1,t0).filter(t=>add(t2,t0).includes(t)); if(g1===g2&&g1!==g0)leak.push([id,'board same as the answer’s']); else if(sh.length)leak.push([id,'board text '+sh.slice(0,4).join(' | ')]); const ws=add(w1,w0); if(ws.length)leak.push([id,'working +'+ws[0].slice(0,50)]);
     const o2=over(); if(o2.length)bad.push([id,'out: '+o2.slice(0,2).join('; ')]);
   } } }
 return [n,bad,leak,labs];}'''
res={}
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':W,'height':H},service_workers='block',reduced_motion='reduce'); c.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    for f in F:
        g=c.new_page(); g.set_default_timeout(120000); er=[]; g.on('pageerror',lambda e: er.append(str(e)[:160]))
        try:
            g.goto('http://127.0.0.1:8779/'+f,wait_until='load'); g.wait_for_timeout(200)
            g.evaluate("()=>{const v=()=>{const h=document.querySelector('#bHint'); return !h||h.offsetWidth>0;}; if(v())return; for(const m of document.querySelectorAll('.modeBtn')){m.click(); if(v())return;}}"); g.wait_for_timeout(100); r=g.evaluate(JS,[N])
        except Exception as e: r=[0,[['-',str(e)[:200]]],[],{}]
        res[f]=r+[er]; nm=f.split('/')[-2]
        d={}
        for i,m in r[1]: d.setdefault(m[:60],[]).append(i)
        print(nm,r[0],'faults',len(r[1]),'leaks',len(r[2]),'errors',er[:2],flush=True)
        for m,l in list(d.items())[:6]: print('    ',m,l[:6])
        for i,m in r[2][:5]: print('     LEAK',i,m)
        g.close(); json.dump(res,open(f'/tmp/press{W}_{part}.json','w'))
    b.close()
