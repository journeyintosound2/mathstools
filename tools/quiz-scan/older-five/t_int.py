from h5 import *
src=sys.argv[1] if len(sys.argv)>1 else None
SHOT='/tmp/'+('old_' if src else 'new_')
with sync_playwright() as pw:
    b,c=ctx(pw)
    for lev,types in [('basic','place,calc,ineq,order,mult,div'),('expected','place_ce,calc_ce,comp_ce,signs_ce,oop_ce')]:
        pg=open_(c,'int',f'?assignment=1&level={lev}&types={types}&count=12',src)
        pg.get_by_role('button',name='Skip student code').click(); pg.wait_for_timeout(200)
        seen=set(); right=0
        for i in range(12):
            q=json.loads(E(pg,"JSON.stringify(questions[idx])"))
            if q['type'] not in seen: seen.add(q['type']); pg.wait_for_timeout(60); pg.screenshot(path=f"{SHOT}{q['type']}.png")
            m=q['mode']
            def ans(ok):
                if m.startswith('numberline'):
                    v=q.get('v',q.get('answer')); step=q.get('step',1); w=v if ok else v+step
                    pg.evaluate("([v])=>{}",[w]); 
                    lo=-10*step; k=round((w-lo)/step)
                    pg.locator('.nlSvg line[stroke=transparent]').nth(k).dispatch_event('click')
                elif m.startswith('choice'):
                    s=q['sym'] if ok else [x for x in '<>=' if x!=q['sym']][0]
                    pg.locator('.choiceBtn',has_text=s).first.click()
                elif m=='order':
                    a=q['answer'] if ok else q['answer'][::-1]
                    if src:
                        E(pg,"currentAnswer="+json.dumps([str(x) for x in a]))
                    else:
                        for x in a: pg.evaluate("t=>[...document.querySelectorAll('.token')].find(e=>e.textContent===t).click()",('−'+str(-x)) if x<0 else str(x))
                else:
                    v=q['answer'] if ok else str(int(q['answer'])+1)
                    pg.locator('.ansInput').first.fill(v.replace('-','−') if i%2 and not src else v)
            if i%3==0:   # wrong, retry, right
                ans(False); pg.keyboard.press('Enter'); pg.wait_for_timeout(40)
                assert 'Only your first try scores' in pg.locator('#badge').inner_text(); pg.locator('#retryBtn').click(); ans(True); pg.keyboard.press('Enter'); assert 'fixed' in pg.locator('#badge').get_attribute('class')
            elif i%3==1 and i<8:  # wrong twice
                ans(False); pg.keyboard.press('Enter'); pg.locator('#retryBtn').click(); ans(False); pg.keyboard.press('Enter'); pg.wait_for_timeout(250)
                print(q['type'],'|',pg.locator('#badge').inner_text().replace('\n',' '),'| retry shown',pg.locator('#retryBtn').is_visible(), q.get('answer',q.get('sym',q.get('v'))))
                pg.screenshot(path=f"{SHOT}wrong_{q['type']}.png")
            else:
                if not src: pg.keyboard.press('Enter'); assert E(pg,"hasMarked")==False,(q)
                ans(True); pg.keyboard.press('Enter'); right+=1
            pg.wait_for_timeout(30); print(q['type'],q.get('prompt',''),E(pg,"JSON.stringify(currentScoreTotals())"))
            pg.locator('#nextBtn').click()
        pg.wait_for_timeout(100); print('FINISH',pg.locator('#scoreLine').inner_text(),'expected',right); assert json.loads(E(pg,'JSON.stringify(currentScoreTotals())'))=={'total':12,'correct':right,'skipped':0}; print(pg.errs)
    b.close()
