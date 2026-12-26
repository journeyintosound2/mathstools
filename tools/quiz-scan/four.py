# lettered graphs on a phone: each on its own answer button, right answer marked right, wrong one wrong, the pictures the same graphs as on a big screen
from base import *
N=int(sys.argv[1]) if len(sys.argv)>1 else 4
FIND="""()=>MMTQ._bank().types.filter(t=>{for(let i=0;i<25;i++){let q;try{q=t.gen()}catch(e){continue}if(/^(graph-)?options$/.test(((q.diagram||{}).config||{}).diagramType||''))return true}return false}).map(t=>t.id)"""
SHOW="""id=>{const t=MMTQ._bank().types.find(t=>t.id===id);let q;for(let i=0;i<60;i++){q=t.gen();if(/^(graph-)?options$/.test(((q.diagram||{}).config||{}).diagramType||''))break}q.type=id;q.label=t.label;MMTQ._show(q);const s=MMTQ._state;s.recs[s.i]=null;return {correct:q.correct,lettered:!!q.lettered,n:q.options.length,prompt:document.getElementById('qPrompt').innerText}}"""
LOOK=r"""()=>{const c=document.getElementById('qCard');const S=[...c.querySelectorAll('.choice svg,#qDiagram svg')].filter(s=>s.getBoundingClientRect().width);
 const small=[];S.forEach(s=>{const m=s.getScreenCTM(),k=Math.hypot(m.a,m.b);s.querySelectorAll('text').forEach(t=>{if(t.textContent.trim())small.push(parseFloat(getComputedStyle(t).fontSize)*k)})});
 return {pics:S.length,buttons:c.querySelectorAll('.choice').length,inButtons:c.querySelectorAll('.choice svg').length,min:small.length?Math.min(...small):99,side:document.documentElement.scrollWidth-innerWidth,diag:!document.getElementById('qDiagram').hidden,curves:S.map(s=>s.innerHTML.replace(/plane-?clip[\w-]*|(id|clip-path)="[^"]*"/g,''))}}"""
bad=0; tot=0; low=99
with sync_playwright() as pw:
    b,c=ctx(pw,390,844)
    for f in Q:
        if 'stage-5' not in f: continue
        pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); open_(pg,f); T=pg.evaluate(FIND)
        if T: pg.evaluate("()=>{const L=Object.keys(MMTQ._bank().levels||{basic:1});const l=L[L.length-1];const t=MMTQ._bank().types.filter(t=>(t.levels||[t.level]).includes(l));MMTQ._start(l,[t[0].id],5)}"); pg.wait_for_timeout(80)
        for t in T:
            for W,H in ((390,844),(320,640),(844,390)):
                pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(160)
                for i in range(N):
                    q=pg.evaluate(SHOW,t); r=pg.evaluate(LOOK); tot+=1; F=[]
                    if q['lettered']:
                        if r['inButtons']!=q['n'] or r['diag']: F.append('not on the buttons')
                        if len(set(r['curves']))<q['n']: F.append('the graphs look the same')
                        k=q['correct'] if i%2 else (q['correct']+1)%q['n']
                        pg.locator('.choice').nth(k).click(); pg.wait_for_timeout(20)
                        good=pg.evaluate("[...document.querySelectorAll('.choice')].map(b=>b.className)"); ok='good' in pg.locator('#feedback').get_attribute('class')
                        if ok!=bool(i%2): F.append('marked wrongly')
                        if 'good' not in good[q['correct']] or (not i%2 and 'bad' not in good[k]): F.append('colours')
                    elif r['pics']!=1: F.append(f"{r['pics']} pictures")
                    low=min(low,r['min'])
                    if r['min']<(9.5 if W>320 else 8): F.append(f"labels {r['min']:.1f}px")
                    if r['side']>1: F.append('sideways')
                    if F: bad+=1; print(f.split('/')[-1],t,W,F,q['prompt'][:60])
            # turning a phone round, or making a window bigger, goes back to the one picture
            pg.set_viewport_size({'width':390,'height':844}); pg.wait_for_timeout(200); q=pg.evaluate(SHOW,t); pg.set_viewport_size({'width':1366,'height':768}); pg.wait_for_timeout(260); r=pg.evaluate(LOOK)
            if r['inButtons'] or r['pics']!=1: bad+=1; print(f,t,'did not go back to one picture',r)
            pg.set_viewport_size({'width':390,'height':844}); pg.wait_for_timeout(260); r=pg.evaluate(LOOK)
            if q['lettered'] and r['inButtons']!=q['n']: bad+=1; print(f,t,'did not go to four buttons',r)
        if er: bad+=1; print('PAGE ERROR',f,er[:2])
        pg.close()
    b.close()
print(tot,'questions, faults',bad,'smallest label %.1f px'%low)
