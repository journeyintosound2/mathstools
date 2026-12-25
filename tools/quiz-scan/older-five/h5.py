import os
import sys,re,json
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..'))+'/'
PAGES={'int':'online-quizzes/stage-4/number/computation-with-integers.html','fdp':'online-quizzes/stage-4/number/fractions-decimals-percentages.html','alg':'online-quizzes/stage-4/algebra/algebraic-techniques.html','equ':'online-quizzes/stage-4/algebra/equations.html','ang':'online-quizzes/stage-4/measurement-space/angle-relationships.html'}
def html(k,src=None):
    s=open(src or ROOT+PAGES[k]).read()
    i=[m.start() for m in re.finditer(r'^\s*\}\)\(\);',s,re.M)]
    # the last IIFE end before the Cloudflare line / module
    end={'equ':-1}.get(k,-1)
    j=i[end]
    return s[:j]+'\nwindow.__E=function(c){return eval(c)};\n'+s[j:]
def ctx(pw,w=1366,h=768,**kw):
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',service_workers='block',**kw)
    c.route(re.compile(r'^https?://(?!localhost)'),lambda r:r.abort())
    return b,c
def open_(c,k,qs='',src=None):
    pg=c.new_page(); pg.errs=[]
    pg.on('pageerror',lambda e:pg.errs.append((e.stack or str(e))[:500]))
    body=html(k,src)
    pg.route(re.compile(re.escape(PAGES[k])),lambda r:r.fulfill(body=body,content_type='text/html; charset=utf-8'))
    pg.goto('http://localhost:8765/'+PAGES[k]+qs); pg.wait_for_function('!!window.__E'); pg.wait_for_timeout(400)
    return pg
E=lambda pg,c:pg.evaluate('c=>window.__E(c)',c)
