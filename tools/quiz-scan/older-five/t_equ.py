from h5 import *
W,H,L=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
def body(q,ok):
    if q['mode']=='quad': r=q['root']; return f'x = {r} or x = −{r}' if ok else str(r)
    v=int(q['answerText']); return (f'x = {v}' if v%2 else str(v)) if ok else str(v+1)
with sync_playwright() as pw:
    b,c=ctx(pw,W,H)
    for lev,types in [('basic','one_add_sub,one_mul_div,one_mixed,representing,verify_simple'),('expected','two_standard,two_frac_whole,two_frac_var,two_brackets,both_sides,collect_terms,representing,verify_expected,word_problems,formula,quad_x2,quad_ax2,quad_count,quad_exact,quad_dec')]:
        n=15 if lev=='basic' else 30
        pg=open_(c,'equ',f'?assignment=1&level={lev}&types={types}&count={n}'); pg.get_by_role('button',name='Skip student code').click(); pg.wait_for_timeout(150)
        if L!='en': pg.select_option('#languageSelect',L); pg.wait_for_timeout(100)
        exp=0; seen=set()
        for i in range(n):
            q=json.loads(E(pg,"JSON.stringify(state.questions[state.index])")); m=q['mode']; t=q['type']
            pg.wait_for_timeout(40)
            sc=pg.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]")
            if sc[0]>1 or (sc[1]>2 and W>800): print('scroll',sc,t)
            if t not in seen: pg.wait_for_timeout(260); pg.screenshot(path=f'/tmp/eq_{t}_{W}_{L}.png')
            def go(ok):
                if m in('input','quad'):
                    pg.locator('#ansInput').fill(body(q,ok)); (pg.keyboard.press('Enter') if i%2 else pg.locator('#enterBtn').click())
                elif m=='mc':
                    k=q['choices'].index(q['correctChoice']); done=[x for x in range(len(q['choices'])) if x!=k and not pg.locator('.choiceGrid .choiceBtn').nth(x).is_disabled()]
                    pg.locator('.choiceGrid .choiceBtn').nth(k if ok else done[0]).click()
                else: pg.locator(f".tfGrid .choiceBtn[data-val={str(q['tf'] if ok else not q['tf']).lower()}]").click()
            def shot(k):
                if (k,t) not in seen: seen.add((k,t)); pg.wait_for_timeout(200); pg.screenshot(path=f'/tmp/eqw_{t}_{W}_{L}.png')
            k=i%4
            if m in('input','quad') and k==0:   # blank and unreadable are free
                pg.locator('#enterBtn').click(); assert not E(pg,'state.answered'); pg.locator('#ansInput').fill('what'); pg.keyboard.press('Enter'); assert not E(pg,'state.answered'); assert pg.locator('#badge').inner_text().strip()
            if k==0: go(True); exp+=1
            elif k==1: # wrong then right on retry
                go(False); pg.wait_for_timeout(30)
                if m=='tf': assert not pg.locator('#retryBtn').is_visible()
                else:
                    tx=pg.locator('#badge').inner_text(); assert E(pg,"tr('correctAnswer')") not in tx,tx
                    pg.locator('#retryBtn').click(); go(True); pg.wait_for_timeout(20); assert 'fixed' in pg.locator('#badge').get_attribute('class'),pg.locator('#badge').inner_text(); assert E(pg,"tr('firstOnly')") in tx,tx   # the first try is the one that scores
            elif k==2: # wrong twice, then shown
                go(False)
                if m!='tf': pg.locator('#retryBtn').click(); go(False)
                pg.wait_for_timeout(30); assert not pg.locator('#retryBtn').is_visible(); tx=pg.locator('#badge').inner_text(); assert E(pg,"tr('correctAnswer')") in tx,tx; shot('w')
            else: pg.locator('#skipBtn').click(); assert E(pg,"tr('correctAnswer')") in pg.locator('#badge').inner_text(); assert not pg.locator('#retryBtn').is_visible(); shot('w')
            seen.add(t)
            if i>0:   # back and forward keeps the mark and the same question
                a=pg.locator('.qArea').inner_text(); pg.locator('#prevBtn').click(); assert E(pg,'state.answered'); pg.locator('#nextBtn').click(); assert pg.locator('.qArea').inner_text()==a,(a,pg.locator('.qArea').inner_text())
            pg.locator('#nextBtn').click()
        pg.wait_for_timeout(200); print(n,exp,E(pg,'state.score'),pg.locator('#scoreLine').inner_text().split('\n')[-1],pg.errs); assert exp==E(pg,'state.score')
        pg.screenshot(path=f'/tmp/eq_end_{lev}_{W}_{L}.png'); pg.close()
    b.close()
