from h5 import *
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1366,768)
lang=sys.argv[3] if len(sys.argv)>3 else 'en'
import g_fdp as G
with sync_playwright() as pw:
    b,c=ctx(pw,W,H); n=0; nud={}
    for lev in ['basic','expected']:
        pg=open_(c,'fdp',f'?assignment=1&level={lev}&types=' + ','.join(["visualFractions","simplifyEquivalent","compareFractions","friendlyConversions","roundDecimals","compareDecimals","compareOrderBasic","percentOfBasic","fractionAddSubBasic","decimalOpsBasic"] if lev=='basic' else ["terminatingRecurring","rationalIrrational","mixedImproper","fractionAddSubExpected","fractionMultDiv","decimalMultDiv","compareOrderExpected","quantityAsFdp","percentageChange","financialPercentages"])+f'&count=40&lang={lang}')
        pg.evaluate(G.JS); pg.get_by_role('button',name=re.compile('Skip student code')).click(); pg.wait_for_timeout(200)
        N=E(pg,"state.questions.length"); ks=E(pg,"new Set(state.questions.map(q=>q.prompt.en+JSON.stringify([q.diagram&&[q.diagram.n,q.diagram.d],q.compareSelect&&q.compareSelect.left,q.dragOrder]))).size"); print(lev,N,'different',ks)
        seen=set(); right=0
        for i in range(N):
            q=json.loads(E(pg,"JSON.stringify((q=>({t:q.type,cc:q.correctChoice,sh:q.shadeBar,ln:q.lineSelect,cs:q.compareSelect,dr:q.dragOrder,v:q.validator,a:__plain(q.answerHTML.en),p:__plain(q.prompt.en)}))(state.questions[state.index]))"))
            if q['t'] not in seen: seen.add(q['t']); pg.wait_for_timeout(120); pg.screenshot(path=f"/tmp/f_{q['t']}_{W}_{lang}.png")
            ok=i%3!=1
            if q['cs']: pg.locator('#cmpSelect').select_option(q['cs']['correct'] if ok else ('<' if q['cs']['correct']=='>' else '>'))
            elif q['sh']:
                pg.locator('#submitBtn').click(); assert E(pg,'state.answered')==False
                for k in range(q['sh']['n'] if ok else (q['sh']['n']+1 if q['sh']['n']<q['sh']['d'] else 1)): pg.locator('.shadeCell').nth(k).click()
            elif q['ln']:
                for v in (q['ln']['correct'] if ok else [q['ln']['correct'][0]+1,(q['ln']['correct'][1]+1)%10]): pg.locator(f'.tickBtn[data-value="{v}"]').click()
            elif q['dr']:
                want=q['dr']['correctValues'] if ok else q['dr']['correctValues'][::-1]
                for k,v in enumerate(want):
                    cur=pg.evaluate("[...document.querySelectorAll('.dragItem')].map(b=>+b.dataset.value)")
                    if abs(cur[k]-v)>1e-9:
                        j=min(range(4),key=lambda z:abs(cur[z]-v)); pg.locator('.dragItem').nth(j).click(); pg.locator('.dragItem').nth(k).click()
            elif q['cc']:
                pg.locator('.choiceBtn[data-id="%s"]'%q['cc']).click() if ok else pg.locator('.choiceBtn:not([data-id="%s"])'%q['cc']).first.click()
            else:
                v=G.val(q['a']); vd=q['v']; s0=q['a'].replace('FR[','').replace('MIX[','').replace(']','').replace('$','').replace('−','-')
                def typ(t): pg.locator('#ansInput').click(); pg.evaluate("t=>{const e=document.getElementById('ansInput');e.textContent=t}",t)
                def nudge(t,tag):
                    global nud
                    typ(t); pg.locator('#submitBtn').click(); st=E(pg,'state.answered'); nud[(q['t'],tag,st)]=nud.get((q['t'],tag,st),0)+1
                    if st: raise SystemExit(('marked',q,t))
                nudge('','empty'); nudge('1 2 3','three numbers')
                f=vd.get('form')
                if vd['kind']=='fraction' and f=='fraction':
                    if vd.get('den'): nudge(f"{vd['n']}/{vd['d']}",'other denominator')
                    elif vd.get('simplest') and vd['d']>1: nudge(f"{vd['n']*2}/{vd['d']*2}",'not simplest')
                if f=='mixed': nudge(f"{vd['n']}/{vd['d']}",'not mixed')
                if f=='improper': nudge(f"{vd['n']//vd['d']} {vd['n']%vd['d']}/{vd['d']}",'not improper')
                if vd.get('exact'): nudge(f"{vd['exact']:.3f}" if round(vd['exact'],3)!=round(vd['exact'],1) else '','not rounded')
                typ(s0 if ok else str(float(v)+1.5))
            pg.locator('#submitBtn').click()
            assert E(pg,'state.answered'),q
            r=E(pg,'state.records[state.index].ok'); bt=pg.locator('#badge').inner_text().replace('\n',' ')
            if r!=ok: print('MISMATCH',q,bt)
            if not ok and i<8: print('  ',q['t'],'|',bt)
            if i in (2,): # look back and forth
                pg.locator('#prevBtn').click(); assert E(pg,'state.answered') and not pg.locator('#submitBtn').is_visible(); pg.locator('#nextBtn').click(); assert E(pg,'state.answered')
            right+=ok
            ov=pg.evaluate("document.documentElement.scrollWidth-innerWidth"); 
            if ov>1: print('sideways',ov,q['t'])
            pg.locator('#nextBtn').click(); n+=1
        pg.wait_for_timeout(80); print(pg.locator('#scoreLine').inner_text(),right,pg.errs)
    print(n,nud); b.close()
