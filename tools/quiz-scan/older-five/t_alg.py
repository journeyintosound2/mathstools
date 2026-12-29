from h5 import *
W,H,L=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
with sync_playwright() as pw:
    b,c=ctx(pw,W,H)
    for lev,types in [('basic','identify_part,notation,words_to_expr,sub_one,like_terms,mul_single_term,div_single_term,expand_bracket,every_value,factorise_number'),('expected','translate_rich,factorise_expected,term_factors,sub_two,sub_two_vars,simplify_mixed,multiply_terms,expand_simplify,alg_frac,pattern_table')]:
        n=20
        pg=open_(c,'alg',f'?assignment=1&level={lev}&types={types}&count={n}'); pg.get_by_role('button',name='Skip student code').click(); pg.wait_for_timeout(150)
        if L!='en': pg.select_option('#languageSelect',L); pg.wait_for_timeout(100)
        exp=0; seen=set(); assert E(pg,"document.documentElement.dir||'ltr'")=='ltr'
        for i in range(n):
            q=json.loads(E(pg,"JSON.stringify(state.questions[state.index])")); t=q['type']; pg.wait_for_timeout(40)
            sc=pg.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]")
            if sc[0]>1 or (sc[1]>2 and W>800): print('scroll',sc,t)
            if t not in seen: pg.wait_for_timeout(260); pg.screenshot(path=f'/tmp/al_{t}_{W}_{L}.png')
            tab=q.get('mode')=='table'
            def go(ok):
                if tab:
                    for k in range(4): pg.locator('.tableInput').nth(k).fill(str(q['tableVals'][k]+(0 if ok or k!=2 else 1)))
                    pg.locator('#submitBtn').click(); return
                a=q['ans']; w=('y' if a!='y' else 'x') if q['form']=='letter' else str(int(a)+1) if q['form']=='num' else '('+a+')+1'
                v=a if ok else w
                if ok and q['form']=='notation': v=v.replace('*','')
                pg.locator('#ansInput').fill(v); (pg.keyboard.press('Enter') if i%2 else pg.locator('#submitBtn').click())
            def shot(k):
                if (k,t) not in seen: seen.add((k,t)); pg.wait_for_timeout(200); pg.screenshot(path=f'/tmp/alw_{t}_{W}_{L}.png')
            k=(i+i//9)%4; ca=E(pg,"tr('correctAnswer')")
            if k==0:
                pg.locator('#submitBtn').click(); assert not E(pg,'state.answered'); assert pg.locator('#badge').inner_text().strip()
                if not tab and q['box'] and q['form'] not in('num','letter'):
                    pg.locator('#ansInput').fill(E(pg,'mathTextFromHTML(state.questions[state.index].box)')); pg.keyboard.press('Enter'); assert not E(pg,'state.answered'),q; pg.wait_for_timeout(180); pg.screenshot(path=f'/tmp/alh_{t}_{W}_{L}.png')
                go(True); exp+=1
            elif k==1:
                go(False); pg.wait_for_timeout(30); assert E(pg,'state.answered'),q; tx=pg.locator('#badge').inner_text(); assert ca not in tx,tx
                pg.locator('#retryBtn').click(); go(True); pg.wait_for_timeout(20); assert 'fixed' in pg.locator('#badge').get_attribute('class'),pg.locator('#badge').inner_text(); assert E(pg,"tr('firstOnly')") in tx,tx   # the first try is the one that scores
            elif k==2:
                go(False); pg.locator('#retryBtn').click(); go(False); pg.wait_for_timeout(30); assert not pg.locator('#retryBtn').is_visible(); assert ca in pg.locator('#badge').inner_text(); shot('w')
            else: pg.locator('#skipBtn').click(); assert ca in pg.locator('#badge').inner_text(); assert not pg.locator('#retryBtn').is_visible(); shot('w')
            seen.add(t); rec=json.loads(E(pg,'JSON.stringify(state.records[state.index])')); want=k==0
            if rec['ok']!=want: print('MARK',q,rec)
            if i==5 and L=='en':   # changing language redraws the same question and keeps its mark
                a=E(pg,'state.questions[5].key'); pg.select_option('#languageSelect','ar'); assert E(pg,'state.answered') and E(pg,'state.questions[5].key')==a; assert 'nativeLine' in pg.locator('#qLabel').inner_html(); pg.select_option('#languageSelect','en')
            if i>0:
                a=pg.locator('.qArea').inner_text(); pg.locator('#prevBtn').click(); assert E(pg,'state.answered'); pg.locator('#submitBtn').click(); assert pg.locator('.qArea').inner_text()==a,(a,pg.locator('.qArea').inner_text())
            pg.locator('#submitBtn').click()
        pg.wait_for_timeout(200); print(n,exp,E(pg,'state.score'),pg.locator('#scoreLine').inner_text(),pg.errs); assert exp==E(pg,'state.score')
        pg.screenshot(path=f'/tmp/al_end_{lev}_{W}_{L}.png'); pg.close()
    b.close()
