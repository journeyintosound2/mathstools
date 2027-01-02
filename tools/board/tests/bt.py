# tests for a board tool:  python3 bt.py <module> goals|fuzz|look|sheet [args]
import sys, importlib, random, json, math, os
RM=os.environ.get('RM','reduce')          # RM=no-preference: with everything moving, as a class sees it
from playwright.sync_api import sync_playwright
SZ=[(1366,650,0),(1280,600,0),(1024,768,0),(1920,1080,0),(1180,750,1),(820,1100,1),(390,780,1),(360,740,1),(844,390,1)]
LV=['sweet','mild','med','spicy']
GRAB="""([H,id])=>{const svg=document.getElementById('board'),el=svg.querySelector(`.hold[data-k="${id}"]`);if(!el)return null;el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;const ok=(x,y)=>{const e=document.elementFromPoint(x,y),h=e&&e.closest('.hold');return h&&h.dataset.k===id};if(ok(cx,cy))return [cx,cy];let best=null,bd=1e9;for(let i=1;i<24;i++)for(let j=1;j<24;j++){const x=r.left+r.width*i/24,y=r.top+r.height*j/24;if(ok(x,y)&&ok(x+3,y)&&ok(x-3,y)&&ok(x,y+3)&&ok(x,y-3)){const d=Math.hypot(x-cx,y-cy);if(d<bd){bd=d;best=[x,y]}}}return best}"""
FAR="""([H,id,px,py])=>{const el=document.querySelector(`#board .hold[data-k="${id}"]`);if(!el)return null;const r=el.getBoundingClientRect(),ok=(x,y)=>{const e=document.elementFromPoint(x,y),h=e&&e.closest('.hold');return h&&h.dataset.k===id};let b=null,bd=0;for(let i=1;i<30;i++)for(let j=1;j<30;j++){const x=r.left+r.width*i/30,y=r.top+r.height*j/30;if(ok(x,y)&&ok(x+4,y)&&ok(x-4,y)&&ok(x,y+4)&&ok(x,y-4)){const d=Math.hypot(x-px,y-py);if(d>bd){bd=d;b=[x,y]}}}return b}"""
W2P="""([H,x,y])=>{const B=window[H],b=document.getElementById('board').getBoundingClientRect(),p=B.px(x,y);return [b.left+p[0]*b.width/B.V.W,b.top+p[1]*b.height/B.V.H]}"""
LAY="""(H)=>{const o=[],W=innerWidth,B=window[H];if(document.documentElement.scrollWidth>W+1)o.push('sideways '+document.documentElement.scrollWidth);const b=document.getElementById('board').getBoundingClientRect();
 document.querySelectorAll('.tile,.chipBtn,.rowB,.lvB,.sayLine,.gT,.gY,.modeBtn,.w').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1))o.push('off '+(e.id||e.textContent.trim().slice(0,20)));if(e.scrollWidth>e.clientWidth+2&&r.width&&!e.classList.contains('w'))o.push('cut '+(e.id||e.textContent.trim().slice(0,20)))});
 const g=document.querySelector('.goal').getBoundingClientRect(),n=document.getElementById('nxBtn').getBoundingClientRect();if(n.width&&W>980&&n.bottom>innerHeight)o.push('goal button off the screen');if(W>980&&document.documentElement.scrollHeight>innerHeight+1)o.push('scrolls '+(document.documentElement.scrollHeight-innerHeight));
 const s=[...document.querySelectorAll('.side .panel')].filter(e=>e.offsetParent);if(W>980&&s.length&&s[s.length-1].getBoundingClientRect().bottom>innerHeight+1)o.push('panel below '+Math.round(s[s.length-1].getBoundingClientRect().bottom-innerHeight));
 const R=(e)=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom}},hit=(p,q,z)=>p.l<q.r-z&&q.l<p.r-z&&p.t<q.b-z&&q.t<p.b-z;
 const T=[...document.querySelectorAll('#board text')].filter(e=>e.textContent.trim()&&!(+e.getAttribute('opacity')<.3)).map(e=>{const r=R(e),f=+e.getAttribute('font-size')*b.width/B.V.W,m=(r.b-r.t-f*.74)/2;if(f<9.9)o.push('small '+e.textContent+' '+f.toFixed(1));if(m>0){r.t+=m;r.b-=m}r.s=e.textContent;r.ok=e.dataset.ok;return r});
 T.forEach((t,i)=>{if(t.l<b.left-1||t.r>b.right+1||t.t<b.top-1||t.b>b.bottom+1)o.push('words off the board: '+t.s);T.slice(i+1).forEach(u=>{if(hit(t,u,2))o.push('words meet: '+t.s+' / '+u.s)})});
 const Hs=[...document.querySelectorAll('#gHands .fr')].map(e=>{const r=R(e);r.s=e.parentNode.dataset.k;return r});Hs.forEach(h=>{if(h.l<b.left-3||h.r>b.right+3||h.t<b.top-3||h.b>b.bottom+3)o.push('handle off the board '+h.s);T.forEach(t=>{if(hit(t,h,4))o.push('handle on words: '+h.s+' / '+t.s)})});
 if(/NaN|undefined|null|Infinity|\\[object/.test(document.getElementById('board').innerHTML+document.getElementById('readBar').textContent+document.getElementById('sayLine').textContent+document.querySelector('.side').textContent))o.push('NaN or undefined');
 const say=document.getElementById('sayLine'),q=say.getBoundingClientRect();if(q.height>parseFloat(getComputedStyle(say).fontSize)*1.45*(W>760?1.6:2.6))o.push('say line too tall '+say.textContent);return o}"""
class H:
    def __init__(s,p,c,hook,touch): s.p,s.c,s.h,s.t=p,c,hook,touch; s.cdp=c.new_cdp_session(p) if touch else None
    def ev(s,js): return s.p.evaluate(f"()=>{{const B=window['{s.h}'],st=B.T().st;return {js}}}")
    def st(s): return s.ev('JSON.parse(JSON.stringify(st))')
    def path(s,a,pts,end=True):
        p=s.p
        if s.t:
            s.cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1]}]})
            for q in pts: s.cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':q[0],'y':q[1]}]})
            if end: s.cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else:
            p.mouse.move(*a); p.mouse.down()
            for q in pts: p.mouse.move(*q)
            if end: p.mouse.up()
        p.wait_for_timeout(30)
    def grab(s,id): return s.p.evaluate(GRAB,[s.h,id])
    def w2p(s,x,y): return s.p.evaluate(W2P,[s.h,x,y])
    def to(s,id,x,y):                       # drag a handle so that its own place ends at (x,y) on the board
        g=s.grab(id)
        if not g: raise Exception('nothing to hold: '+id)
        h=s.ev(f"(B.last().hands.find(h=>h.id==='{id}')||null)"); e=s.w2p(x,y)
        if h:
            b=s.p.evaluate("()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.left,r.top]}"); o=[g[0]-b[0]-h['x'],g[1]-b[1]-h['y']]; e=[e[0]+o[0],e[1]+o[1]]
        s.path(g,[(g[0]+(e[0]-g[0])*i/8,g[1]+(e[1]-g[1])*i/8) for i in range(1,9)])
    def by(s,id,dx,dy):
        g=s.grab(id)
        if not g: raise Exception('nothing to hold: '+id)
        a=s.w2p(0,0); b=s.w2p(dx,dy); d=[b[0]-a[0],b[1]-a[1]]; s.path(g,[(g[0]+d[0]*i/8,g[1]+d[1]*i/8) for i in range(1,9)])
    def sw(s,id,deg):
        s.grab(id); c=s.ev(f"B.T().pin('{id}',st)"); c=s.w2p(*c); g=s.p.evaluate(FAR,[s.h,id,c[0],c[1]])
        if not g: raise Exception('nothing to hold: '+id)
        L=[]; n=max(6,int(abs(deg)/12))
        for i in range(1,n+1): t=-math.radians(deg*i/n); x,y=g[0]-c[0],g[1]-c[1]; L.append((c[0]+x*math.cos(t)-y*math.sin(t),c[1]+x*math.sin(t)+y*math.cos(t)))
        s.path(g,L)
    def js(s,sel): s.p.evaluate("q=>{const e=document.querySelector(q);if(e&&!e.disabled)e.click()}",sel); s.p.wait_for_timeout(15)
    def press(s,t):
        ok=s.p.evaluate("t=>{const e=[...document.querySelectorAll('#toolBox [data-b]')].find(x=>x.textContent.trim()===t);if(!e||e.disabled)return false;e.click();return true}",t); s.p.wait_for_timeout(15)
        if not ok: raise Exception('button '+t)
    def do(s,ops):
        if callable(ops): ops=ops(s) or []
        for o in ops:
            if callable(o): o=o(s.st())
            if isinstance(o,list): s.do(o); continue
            k=o[0]; a=o[1:]
            {'to':s.to,'by':s.by,'sw':s.sw,'b':s.press,'k':lambda:s.js('#keepBtn'),'t':lambda i:s.js(f'[data-t="{i}"]'),'w':lambda i:s.js(f'[data-w="{i}"]'),'key':lambda i:s.key(i)}[k](*a)
    def key(s,i): s.p.keyboard.press(i); s.p.wait_for_timeout(15)
def open_(s,M,w,h,t,rm=None):
    rm=rm or RM
    b=s.chromium.launch(); c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=bool(t),reduced_motion=rm); p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e)+' '+(e.stack or '')[:300])); p.goto('http://127.0.0.1:8779/'+M.URL); p.wait_for_timeout(700); return b,c,p,H(p,c,M.HOOK,bool(t))
def goalsOf(h): return h.p.evaluate("H=>{const C=window[H].C.tabs,o=[];Object.keys(C).forEach(t=>['sweet','mild','med','spicy'].forEach(l=>C[t].goals[l].forEach((g,i)=>o.push([+t,l,i]))));return o}",h.h)
def setG(h,t,l,i): h.js(f'#mode_{t}'); h.js(f'#lv_{l}'); [h.js('#nxBtn') for _ in range(i)]; h.p.wait_for_timeout(20)
def goals(M,a):
    bad=[]; n=0; sizes=[(1366,650,0),(1180,750,1),(390,780,1),(1024,768,0)]
    if a: sizes=sizes[:int(a[0])]
    with sync_playwright() as s:
        for w,hh,t in sizes:
            b,c,p,h=open_(s,M,w,hh,t); G=goalsOf(h)
            for k in G:
                if len(a)>1 and not ('%d%s%d'%(k[0],k[1],k[2])).startswith(a[1]): continue
                setG(h,*k); m0=h.ev('B.S.met'); T=h.ev('B.goal().t(st,B)'); sol=M.SOL.get((k[0],k[1],k[2]))
                if m0: bad.append((w,k,'already met',m0))
                if not sol: bad.append((w,k,'NO SOLUTION WRITTEN',T)); continue
                half=''
                try: h.do(sol)
                except Exception as e: bad.append((w,k,'ERR',str(e)[:160],T))
                if RM!='reduce': h.p.wait_for_timeout(1100)
                m=h.ev('B.S.met'); n+=1
                if not m: bad.append((w,k,'not met',T,h.st(),h.ev("document.getElementById('gY').textContent")))
                L=p.evaluate(LAY,M.HOOK); bad+=[(w,k,'LAY',x) for x in L]
                if w==sizes[0][0] and len(a)>2: print(k,T,'->',m)
            bad+=[(w,'PAGE',e) for e in p.errs]; b.close()
    print(n,'goals done by hand;',len(bad),'faults'); [print('  ',x) for x in bad[:40]]
def fuzz(M,a):
    random.seed(int(a[0]) if a else 5); N=int(a[1]) if len(a)>1 else 120; bad=[]; nm=nl=0
    with sync_playwright() as s:
        for w,hh,t in SZ:
            b,c,p,h=open_(s,M,w,hh,t); tabs=h.ev('Object.keys(B.C.tabs)')
            for i in range(N):
                x=random.random(); what=''
                try:
                    if x<.06: what='tab'; h.js('#mode_'+random.choice(tabs))
                    elif x<.12: what='lv'; h.js('#lv_'+random.choice(LV))
                    elif x<.2: what='nx'; h.js(random.choice(['#nxBtn','#nxBtn','#newBtn','#againIcon']))
                    elif x<.3: what='tile'; h.p.evaluate("r=>{const L=[...document.querySelectorAll('.tile:not(:disabled),.rowB')];if(L.length)L[Math.floor(r*L.length)].click()}",random.random())
                    elif x<.38: what='tool'; h.p.evaluate("r=>{const L=[...document.querySelectorAll('#toolBox [data-b]:not(:disabled)')];if(L.length)L[Math.floor(r*L.length)].click()}",random.random())
                    elif x<.42: what='keep'; h.js('#keepBtn')
                    elif x<.5:
                        k=random.choice(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']); ids=h.ev("[...document.querySelectorAll('#board .hold')].map(e=>e.dataset.k)"); what='key'
                        if ids: h.p.evaluate("id=>{const e=document.querySelector(`#board .hold[data-k='${id}']`);if(e)e.focus()}",random.choice(ids)); [h.key(k) for _ in range(random.randint(1,4))]
                    else:
                        ids=h.ev("[...document.querySelectorAll('#board .hold')].map(e=>e.dataset.k)")
                        if ids:
                            id=random.choice(ids); what='drag '+id; g=h.grab(id)
                            if g:
                                r=p.evaluate("()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}"); f=random.choice([.25,.6,1.1]); e=(g[0]+random.uniform(-1,1)*(r[2]-r[0])*f*.6,g[1]+random.uniform(-1,1)*(r[3]-r[1])*f*.6); m=(g[0]+random.uniform(-60,60),g[1]+random.uniform(-60,60))
                                h.path(g,[(g[0]+(m[0]-g[0])*j/4,g[1]+(m[1]-g[1])*j/4) for j in range(1,5)]+[(m[0]+(e[0]-m[0])*j/6,m[1]+(e[1]-m[1])*j/6) for j in range(1,7)])
                except Exception as e: bad.append((w,'ERR',what,str(e)[:200]))
                L=p.evaluate(LAY,M.HOOK); nl+=1; where=h.ev("[B.S.tab,B.S.lv,B.S.gi]")
                bad+=[(w,where,what,x,h.st()) for x in L[:3]]
                if M.CHECK:
                    r=p.evaluate(M.CHECK,M.HOOK); nm+=1; bad+=[(w,where,what,'CHECK',x,h.st()) for x in (r or [])[:3]]
            bad+=[(w,'PAGE',e) for e in p.errs]; b.close()
    K={}
    for x in bad:
        k=str(x[3] if len(x)>3 else x[-1]); k=''.join(ch for ch in k if not ch.isdigit())+(str(x[4])[:60] if len(x)>4 and x[3]=='CHECK' else ''); K.setdefault((k,str(x[1])[:3]),[]).append(x)
    print(nl,'pictures,',nm,'measured again;',len(bad),'faults of',len(K),'kinds'); [print('  ',len(v),v[0]) for v in sorted(K.values(),key=len,reverse=True)[:int(a[2]) if len(a)>2 else 22]]
def big(M,a):                                # the largest text, full screen, and every goal's start and end: does anything run off or meet?
    bad=[]; n=0
    with sync_playwright() as s:
        for w,hh,t,fz in ((1366,650,0,'l'),(1366,650,0,'m'),(1024,768,0,'l'),(390,780,1,'l')):
            b,c,p,h=open_(s,M,w,hh,t); p.evaluate("f=>{const b=[...document.querySelectorAll('[data-fsz]')].find(e=>e.tagName==='BUTTON'&&e.dataset.fsz===f);b?b.click():document.getElementById('app').dataset.fsz=f}",fz); p.wait_for_timeout(200)
            for k in goalsOf(h):
                setG(h,*k); p.evaluate("()=>document.querySelectorAll('.tile.cov').forEach(e=>e.click())"); p.wait_for_timeout(40); L=p.evaluate(LAY,M.HOOK); n+=1; bad+=[(w,fz,k,x) for x in L if not x.startswith(('scrolls','panel below','say line'))]
            bad+=[(w,'PAGE',e) for e in p.errs]; b.close()
    K={}
    for x in bad: K.setdefault((x[0],x[1],''.join(ch for ch in str(x[-1]) if not ch.isdigit())),[]).append(x)
    print(n,'pictures with large text;',len(bad),'faults'); [print('  ',len(v),v[0]) for v in list(K.values())[:14]]
def sheet(M,a):                              # every goal: how it starts, and how it ends, on one picture each
    from PIL import Image; import io
    w,hh,t=(1366,650,0) if not a or a[0]=='d' else (390,780,1); ims=[]
    with sync_playwright() as s:
        b,c,p,h=open_(s,M,w,hh,t)
        for k in goalsOf(h):
            if len(a)>1 and not ('%d%s%d'%(k[0],k[1],k[2])).startswith(a[1]): continue
            setG(h,*k); i1=Image.open(io.BytesIO(p.screenshot())); 
            try: h.do(M.SOL.get(tuple(k),[]))
            except Exception as e: print(k,e)
            ims.append((i1,Image.open(io.BytesIO(p.screenshot()))))
        b.close()
    cw=620 if w>800 else 300; ch=int(cw*hh/w); cols=2 if w>800 else 6; per=8 if w>800 else 12; flat=[x for z in ims for x in z]
    for n in range(0,len(flat),per):
        L=flat[n:n+per]; S=Image.new('RGB',(cols*cw,((len(L)+cols-1)//cols)*ch),'white'); [S.paste(x.resize((cw,ch)),((i%cols)*cw,(i//cols)*ch)) for i,x in enumerate(L)]; S.save(f'/tmp/sh{n//per}.png'); print(f'/tmp/sh{n//per}.png')
def look(M,a):                               # look "1sweet0" d|p : one goal, start and end
    k=(int(a[0][0]),a[0][1:-1],int(a[0][-1])); w,hh,t=(1366,650,0) if len(a)<2 or a[1]=='d' else (390,780,1)
    with sync_playwright() as s:
        b,c,p,h=open_(s,M,w,hh,t); setG(h,*k); p.screenshot(path='/tmp/l0.png'); h.do(M.SOL.get(k,[])); p.screenshot(path='/tmp/l1.png'); print(h.st(),p.errs); b.close()
if __name__=='__main__': M=importlib.import_module(sys.argv[1]); globals()[sys.argv[2]](M,sys.argv[3:])
