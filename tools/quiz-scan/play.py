# the real thing on every quiz: start screen → skip through → certificate; teacher's builder link → the task opens straight into question 1
from base import *
pat=sys.argv[1] if len(sys.argv)>1 else ''
bad=0
with sync_playwright() as pw:
    b,c=ctx(pw)
    for f in Q:
        if pat and not re.search(pat,f): continue
        pg=c.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e)[:200])); W=[]
        try:
            pg.goto(B+f); pg.wait_for_function('window.MMTQ && MMTQ._bank && MMTQ._bank()',timeout=30000); pg.add_style_tag(content='#mmtLoginOverlay{display:none!important}')
            go=pg.get_by_role('button',name=re.compile('^Start quiz')); go.first.click(); pg.wait_for_selector('#qCard',state='visible',timeout=5000)
            n=0
            while n<60:
                n+=1
                if pg.evaluate("()=>{const s=document.getElementById('skipBtn');if(s&&!s.hidden&&s.offsetParent){s.click();return 1}return 0}")==0 and pg.evaluate("()=>{const s=document.getElementById('nextBtn');return !s||!s.offsetParent}"): break
                r=pg.evaluate("()=>{const c=document.querySelector('#cert,.cert,#certModal,#certOverlay');const s=document.getElementById('nextBtn');if(s&&s.offsetParent){s.click();return 'next'}return c?'cert':'none'}")
                if r!='next': break
            pg.wait_for_timeout(120); t=pg.locator('body').inner_text(); 
            if not re.search(r'0 ?(/|out of) ?\d+|0%',t): W.append('no result screen? '+t[-160:].replace('\n',' '))
            pg.goto(B+f+'?builder=1'); pg.wait_for_function('window.MMTQ && MMTQ._bank && MMTQ._bank()'); pg.locator('#generateAssignmentBtn').click(timeout=4000); u=pg.locator('#assignmentLinkOut').input_value()
            pg.goto(B+u.split('/',3)[3]); pg.wait_for_selector('#qCard',state='visible',timeout=8000)
            if pg.get_by_role('button',name=re.compile('^Start quiz')).count(): W.append('task link shows the start screen')
        except Exception as e: W.append('ERR '+str(e)[:200].replace('\n',' '))
        if E or W: bad+=1; print(f.replace('online-quizzes/',''),W,E[:2])
        pg.close()
    b.close()
print('quizzes',len([f for f in Q if not pat or re.search(pat,f)]),'with something',bad)
