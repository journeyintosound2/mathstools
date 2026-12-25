import json,re,sys,glob,os
from playwright.sync_api import sync_playwright
# the repo's own folder; serve it first: python3 -m http.server 8765, from the repo root
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/'; B=os.environ.get('QS_BASE','http://localhost:8765/')
OUT=os.environ.get('QS_OUT','/tmp/quiz-scan'); os.makedirs(OUT,exist_ok=True)
Q=[]
for s in ('early-stage-1','stage-1','stage-2','stage-3','stage-4','stage-5'):
    for f in sorted(glob.glob(R+'online-quizzes/'+s+'/*/*.html')):
        t=open(f,encoding='utf-8').read()
        if 'topic-quiz/engine.js' in t: Q.append(f[len(R):])
def patch(route):
    u=route.request.url
    if 'localhost' not in u: return route.abort()
    p=u.split('?')[0].replace(B,'')
    if p.endswith('topic-quiz/engine.js'):
        t=open(R+p,encoding='utf-8').read(); a='window.MMTQ = { run,'; assert t.count(a)==1
        return route.fulfill(body=t.replace(a,'window.MMTQ = { _bank:() => BANK, _polish:polish, _show:q => { S.qs=[polish(q)]; S.recs=[null]; S.miss=[null]; S.i=0; showQuestion(); }, run,'),content_type='text/javascript')
    if re.search(r'topic-quiz/s[1235]\.js$',p):
        t=open(R+p,encoding='utf-8').read(); n=len(re.findall(r'const q = rg\((b, id)?\);',t)); assert n>=1,(p,n)
        t=re.sub(r'const q = rg\((b, id)?\);',lambda m:'const q = (window.__SRC = rg(%s));'%(m[1] or ''),t)
        return route.fulfill(body=t,content_type='text/javascript')
    route.continue_()
def ctx(pw,w=1366,h=768,touch=False):
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=touch,reduced_motion='reduce'); c.route('**/*',patch); return b,c
def open_(pg,f):
    pg.goto(B+f); pg.wait_for_function('window.MMTQ && MMTQ._bank && MMTQ._bank()',timeout=30000)
    pg.add_style_tag(content='#mmtLoginOverlay{display:none!important}')
