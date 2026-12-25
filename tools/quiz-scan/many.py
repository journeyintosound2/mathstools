# n samples of each type, the picture (and question) only: python3 many.py <page regex> <type regex> n out [W] [after]
from base import *; from PIL import Image; import io
pat,ty,n,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; W=int(sys.argv[5]) if len(sys.argv)>5 else 1366; after=len(sys.argv)>6
D=json.load(open(OUT+'/gen.json')); ims=[]
JS="""([id,after])=>{const t=MMTQ._bank().types.find(t=>t.id===id);const q=t.gen();q.type=t.id;q.label=t.label;MMTQ._show(q);if(after)document.getElementById('skipBtn').click();return 1}"""
with sync_playwright() as pw:
    b,c=ctx(pw,W,768)
    for f in Q:
        if not re.search(pat,f): continue
        T=[t for t in D[f]['T'] if re.search(ty,t)]
        if not T: continue
        pg=c.new_page(); open_(pg,f)
        pg.evaluate("()=>{const L=Object.keys(MMTQ._bank().levels||{basic:1});const l=L[L.length-1];const t=MMTQ._bank().types.filter(t=>(t.levels||[t.level]).includes(l));MMTQ._start(l,[t[0].id],5)}")
        for t in T:
            for i in range(n):
                pg.evaluate(JS,[t,after]); pg.wait_for_timeout(50)
                e=pg.query_selector('#qBody') or pg.query_selector('.qCard'); im=Image.open(io.BytesIO(e.screenshot())).convert('RGB'); ims.append(im)
        pg.close()
    b.close()
cw=520; ims=[i.resize((cw,int(i.height*cw/i.width)),Image.LANCZOS) for i in ims]; cols=3; h=[0]*cols; pos=[]
for i in ims: k=min(range(cols),key=lambda k:h[k]); pos.append((k,h[k])); h[k]+=i.height+4
S=Image.new('RGB',(cols*(cw+4),max(h)),'#64748b')
for i,(k,y) in zip(ims,pos): S.paste(i,(k*(cw+4),y))
S.save(out); print(len(ims),S.size)
