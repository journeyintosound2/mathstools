from h5 import *
W,H=int(sys.argv[1]),int(sys.argv[2]); lang=sys.argv[3]; opts=sys.argv[4] if len(sys.argv)>4 else ''
with sync_playwright() as pw:
    b,c=ctx(pw,W,H); shots=[]
    for lev,types in [('basic','straight,right,point,vertical,protractor,protractor_reflex,protractor_difference'),('expected','mixedBasic,parallelMixed,parallelCorresponding,parallelAlternate,parallelCointerior')]:
        pg=open_(c,'ang',f'?assignment=1&level={lev}&types={types}&count=21{opts}')
        pg.get_by_role('button',name=re.compile('Skip student code')).click(); pg.wait_for_timeout(250)
        if lang!='en': pg.locator('#languageSelect').select_option(lang); pg.wait_for_timeout(150)
        n=E(pg,'state.questions.length'); seen=set(); right=0
        for i in range(n):
            q=json.loads(E(pg,"JSON.stringify(state.questions[state.index])")); a=q['answer']
            if q['id'] not in seen: seen.add(q['id']); pg.wait_for_timeout(120); f=f"/tmp/an_{q['id']}_{W}_{lang}.png"; pg.screenshot(path=f); shots.append(f)
            svg0=pg.locator('#diagramCard svg').evaluate('e=>e.innerHTML')
            def go(v,reason):
                if q.get('reasonId'): pg.locator(f'.reasonBtn[data-reason="{reason}"]').click()
                pg.locator('#ansInput').fill(v); pg.keyboard.press('Enter'); pg.wait_for_timeout(30)
            R=q.get('reasonId'); other='point360' if R!='point360' else 'right90'
            # blank first: nothing is marked
            if R: pg.locator(f'.reasonBtn[data-reason="{R}"]').click()
            pg.locator('#ansInput').fill(''); pg.keyboard.press('Enter'); assert not E(pg,'state.answered'),'blank marked'
            m=i%4
            if m==0: go(f"{q.get('u','x') or 'x'} = {a}°",R); right+=1
            elif m==1:
                go(str(a),other) if R else go(str(a+5),None)
                t=pg.locator('#badge').inner_text(); assert pg.locator('#retryBtn').is_visible()
                pg.locator('#retryBtn').click(); assert pg.locator('#diagramCard svg').evaluate('e=>e.innerHTML')==svg0,'picture changed'
                go(str(a),R); tx=t; assert 'fixed' in pg.locator('#badge').get_attribute('class'),pg.locator('#badge').inner_text(); assert E(pg,"tr('firstOnly')") in tx,tx   # the first try is the one that scores
                if i<8: print(' ',q['id'],'|',t.replace('\n',' '))
            elif m==2:
                go(str(a+5),R); t1=pg.locator('#badge').inner_text(); pg.locator('#retryBtn').click(); go(str(a+10),R); t=pg.locator('#badge').inner_text(); assert not pg.locator('#retryBtn').is_visible() and str(a) in t,(t,a)
                if i<8: print(' ',q['id'],'|',t1.replace('\n',' '),'||',t.replace('\n',' ')); pg.screenshot(path=f'/tmp/an_wrong_{lev}_{W}_{lang}.png'); 
            else:
                pg.locator('#skipBtn').click(); t=pg.locator('#badge').inner_text(); assert str(a) in t,(t,a)
            if i==5:
                pg.locator('#prevBtn').click(); assert E(pg,'state.answered'); pg.locator('#nextBtn').click(); assert pg.locator('#diagramCard svg').evaluate('e=>e.innerHTML')==svg0
            ov=pg.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]")
            if ov[0]>1 or (W>900 and ov[1]>1): print('scroll',ov,q['id'])
            pg.locator('#nextBtn').click()
        pg.wait_for_timeout(80); print(n,right,pg.locator('#scoreLine').inner_text(),pg.errs)
        shots.append(f'/tmp/an_wrong_{lev}_{W}_{lang}.png')
    b.close()
import subprocess; subprocess.run(['python3','sheet.py','/tmp/s.png','4','480' if W>500 else '300']+shots)
