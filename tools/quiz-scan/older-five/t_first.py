# only the first try scores (Integers, Algebraic Techniques, Equations, Angle Relationships): every way of trying to win the mark back
import sys
from h5 import *
TY={'int':'calc','alg':'sub_one','equ':'one_add_sub','ang':'straight'}
LANG=sys.argv[1] if len(sys.argv)>1 else 'en'
def tot(pg,k): return json.loads(E(pg,"JSON.stringify(currentScoreTotals())")) if k=='int' else json.loads(E(pg,"JSON.stringify({total:state.records.filter(Boolean).length,correct:state.records.filter(r=>r&&r.ok).length,skipped:state.records.filter(r=>r&&r.skipped).length})"))
with sync_playwright() as pw:
    b,c=ctx(pw)
    for k in TY:
        for way in ('fix','fix after skipping','fix after a change of language','wrong again then change language','go back and return','submit early with it open'):
            pg=open_(c,k,f'?assignment=1&level=basic&types={TY[k]}&count=10')
            for nm in ('Skip student code','Use demo mode','Skip'):
                x=pg.get_by_role('button',name=nm)
                if x.count() and x.first.is_visible(): x.first.click(); break
            pg.wait_for_timeout(200)
            if LANG!='en': pg.select_option('#languageSelect',LANG); pg.wait_for_timeout(100)
            inp='.ansInput' if k=='int' else '#ansInput'
            def right():
                q=json.loads(E(pg,"JSON.stringify(questions[idx])" if k=='int' else "JSON.stringify(state.questions[state.index])"))
                return str(q['answer']) if k in('int','ang') else str(q['ans']) if k=='alg' else re.sub('−','-',E(pg,"stripHTML(state.questions[state.index].answerHTML)"))
            def go(ok):
                if k=='ang': pg.locator(f".reasonBtn[data-reason=\"{json.loads(E(pg,'JSON.stringify(state.questions[state.index])'))['reasonId']}\"]").click() if pg.locator('.reasonBtn').count() else 0
                pg.locator(inp).first.fill(right() if ok else '7777'); pg.keyboard.press('Enter'); pg.wait_for_timeout(40)
            nxt=lambda: (pg.locator('#nextBtn') if pg.locator('#nextBtn').is_visible() else pg.locator('#submitBtn')).click()
            cls=lambda: pg.locator('#badge').get_attribute('class')
            go(True); assert 'ok' in cls(),(k,cls(),pg.locator('#badge').inner_text()); assert tot(pg,k)=={'total':1,'correct':1,'skipped':0}; nxt()
            want={'total':2,'correct':1,'skipped':0}
            if way=='fix': go(False); assert tot(pg,k)==want; pg.locator('#retryBtn').click(); assert tot(pg,k)==want,'the mark went away'; go(True); assert 'fixed' in cls()
            elif way=='fix after skipping': go(False); pg.locator('#retryBtn').click(); pg.locator('#skipBtn').click(); assert not pg.locator('#retryBtn').is_visible()
            elif way=='fix after a change of language': go(False); pg.locator('#retryBtn').click(); pg.select_option('#languageSelect','ar' if LANG!='ar' else 'en'); pg.wait_for_timeout(60); go(True); assert 'fixed' in cls(),cls()
            elif way=='wrong again then change language':
                go(False); pg.locator('#retryBtn').click(); go(False); pg.select_option('#languageSelect','fa'); pg.wait_for_timeout(60)
                if k=='int': go(True); assert 'fixed' in cls(),cls()   # this quiz asks the question again in the new language
            elif way=='go back and return':
                if k=='int': pg.close(); continue
                go(False); pg.locator('#retryBtn').click(); pg.locator('#prevBtn').click(); assert E(pg,'state.answered'); nxt(); assert not E(pg,'state.answered'); assert tot(pg,k)==want; go(True); assert 'fixed' in cls()
            else:
                go(False); pg.locator('#retryBtn').click(); pg.locator('#mmtSubmitBtn').click(); pg.locator('#mmtSubmitYes').click(); pg.wait_for_timeout(250); w=pg.locator('#scoreLine').inner_text(); assert re.search(r'1\D+2',w),(k,w)
            assert tot(pg,k)==want,(k,way,tot(pg,k),want); assert not pg.errs,pg.errs
            if way=='fix': pg.wait_for_timeout(250); pg.screenshot(path=f'/tmp/first_{k}_{LANG}.png')
            pg.close()
        print(k,LANG,'ok')
    b.close()
