from h5 import *
from collections import Counter,defaultdict
from fractions import Fraction as Fr
JS='''window.__plain=h=>{const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('svg').forEach(e=>e.remove());
 d.querySelectorAll('.recurringDec').forEach(e=>{const t=e.textContent;const chars=[...e.childNodes].map(c=>({ch:c.textContent,dot:c.nodeType===1&&c.classList.contains('recDot')}));let s='',on=false,k=0;const last=chars.map(c=>c.dot).lastIndexOf(true),first=chars.findIndex(c=>c.dot);chars.forEach((c,i)=>{if(i===first)s+='{';s+=c.ch;if(i===last)s+='}'});e.textContent='REC['+s+']'});
 d.querySelectorAll('.mixed').forEach(e=>{e.textContent='MIX['+e.querySelector('span').textContent+' '+e.querySelector('.top').textContent+'/'+e.querySelector('.bottom').textContent+']'});
 d.querySelectorAll('.frac').forEach(e=>{e.textContent='FR['+e.querySelector('.top').textContent+'/'+e.querySelector('.bottom').textContent+']'});
 d.querySelectorAll('.radical').forEach(e=>{e.textContent='ROOT['+e.textContent+']'});return d.textContent.replace(/\\s+/g,' ').trim()}'''
def val(t):
    t=t.strip().replace('−','-').replace('$','').replace(',','')
    neg=1
    if t.startswith('-'): neg=-1; t=t[1:].strip()
    m=re.fullmatch(r'MIX\[(\d+) (\d+)/(\d+)\]',t)
    if m: return neg*(int(m[1])+Fr(int(m[2]),int(m[3])))
    m=re.fullmatch(r'FR\[(\d+)/(\d+)\]',t)
    if m: return neg*Fr(int(m[1]),int(m[2]))
    m=re.fullmatch(r'REC\[(\d+)\.(\d*)\{(\d+)\}\]',t)
    if m: a,b,c2=m[1],m[2],m[3]; return neg*(Fr(int(a+b),10**len(b))+Fr(int(c2),(10**len(c2)-1)*10**len(b)))
    m=re.fullmatch(r'REC\[([\d.]+)\]',t)
    if m: return neg*Fr(m[1])
    m=re.fullmatch(r'([\d.]+)%',t)
    if m: return neg*Fr(m[1])/100
    m=re.fullmatch(r'\d*\.?\d+',t)
    if m: return neg*Fr(t)
    raise ValueError(t)
def rnd(x,p):  # half up
    k=10**p; return Fr((x*k*2+1)//2,k)
def key(v):  # what a student would type
    return str(v)
if __name__=='__main__':
  N=int(sys.argv[1]) if len(sys.argv)>1 else 400
  with sync_playwright() as pw:
    b,c=ctx(pw); pg=open_(c,'fdp','?builder=1'); pg.evaluate(JS); bad=Counter(); tot=Counter(); distinct=defaultdict(set); ex=defaultdict(list)
    for t in json.loads(E(pg,"JSON.stringify([...TYPE_SETS.basic,...TYPE_SETS.expected])")):
        qs=json.loads(E(pg,"(()=>{state.language='en';return JSON.stringify(Array.from({length:%d},()=>{const q=GENERATORS['%s']();const f=x=>typeof x==='function'?x():x;return {...q,p:__plain(q.prompt.en),pf:__plain(q.prompt.fa),pa:__plain(q.prompt.ar),a:__plain(q.answerHTML.en),ch:(q.choices||[]).map(c=>[c.id,__plain(f(c.label))]),dr:q.dragOrder&&q.dragOrder.items.map(i=>[__plain(i.display),i.value]),dv:q.dragOrder&&q.dragOrder.correctValues,cs:q.compareSelect&&[__plain(q.compareSelect.left),__plain(q.compareSelect.right),q.compareSelect.correct],selfOK:q.choices||q.dragOrder||q.shadeBar||q.lineSelect||q.compareSelect?'-':null}}))})()"%(N,t)))
        for q in qs:
            tot[t]+=1; distinct[t].add(q['p']+str(q['ch'])+str(q['dr'])); p=q['p']; a=q['a']
            def B(k): bad[(t,k)]+=1; ex[(t,k)].append((p[:120],a,q['ch'] or q['dr'] or ''))
            blob=json.dumps([p,q['pf'],q['pa'],a,q['ch'],q['dr']],ensure_ascii=False)
            if re.search(r'undefined|NaN|null|\[object|\.\d*0000',re.sub(r'"dr": null|null\]$','',blob).replace('null','')) : B('junk')
            if q['ch']:
                ls=[x[1] for x in q['ch']]
                if len(set(ls))!=len(ls): B('choices repeat')
                if sum(x[0]==q['correctChoice'] for x in q['ch'])!=1: B('no right choice')
            right=dict(map(tuple,q['ch'])).get(q['correctChoice']) if q['ch'] else None
            try:
                if q['dr']:
                    vs=[val(x[0]) for x in q['dr']]
                    if len(set(vs))<len(vs): B('equal values')
                    for (x,y) in q['dr']:
                        if abs(float(val(x))-y)>1e-9: B('value off')
                    if [round(float(v),6) for v in sorted(vs)]!=[round(v,6) for v in q['dv']]: B('order wrong')
                elif q['cs']:
                    l,r=val(q['cs'][0]),val(q['cs'][1])
                    if ('<' if l<r else '>')!=q['cs'][2] or l==r: B('compare')
                elif p.startswith('Shade'):
                    if val(re.search(r'FR\[[^\]]*\]',p)[0])!=Fr(q['shadeBar']['n'],q['shadeBar']['d']): B('shade')
                elif p.startswith('What fraction'):
                    f=Fr(q['diagram']['n'],q['diagram']['d'])
                    if val(a)!=f: B('identify')
                    if 'Simplify' in p and Fr(int(re.search(r'\d+',a)[0]))>99: B('x')
                elif re.match(r'(Simplify|Convert|Write (FR|MIX)|Calculate|Round|Find [\d.]+%|Increase|Decrease)',p) and not q['ch']:
                    if p.startswith('Calculate'):
                        e=p[10:].strip().rstrip('.')
                        e=re.sub(r'MIX\[(\d+) (\d+)/(\d+)\]',r'(Fr(\1)+Fr(\2,\3))',e); e=re.sub(r'FR\[(\d+)/(\d+)\]',r'Fr(\1,\2)',e)
                        e=re.sub(r'(?<![\w(,.])(\d+\.?\d*)(?![\w,)])',r'Fr("\1")',e).replace('−','-').replace('×','*').replace('÷','/')
                        w=eval(e)
                    elif p.startswith('Round'):
                        x=Fr(re.search(r'Round ([\d.]+)',p)[1]); m=re.search(r'to (\d) decimal',p); w=rnd(x,int(m[1]) if m else 0)
                        dp=len(a.split('.')[1]) if '.' in a else 0
                        if dp!=(int(m[1]) if m else 0): B('dp')
                    elif p.startswith('Find'):
                        m=re.match(r'Find ([\d.]+)% of (\d+)',p); w=Fr(m[1])*int(m[2])/100
                    elif p[:8] in('Increase','Decrease'):
                        m=re.match(r'(\w+) (\d+) by (\d+)%',p); w=int(m[2])*(1+(1 if m[1]=='Increase' else -1)*Fr(int(m[3]),100))
                    else:
                        x=re.search(r'(MIX\[[^\]]*\]|FR\[[^\]]*\]|[\d.]+%|\d+\.\d+)',p)[1]; w=val(x)
                    if val(a)!=w: B('answer')
                elif p.startswith('Approx'):
                    n=int(re.search(r'ROOT\[(\d+)\]',p)[1]); 
                    if abs(float(val(a))-n**.5)>.05: B('root')
                elif p.startswith('Between'):
                    n=int(re.search(r'ROOT\[(\d+)\]',p)[1]); l,h=q['lineSelect']['correct']
                    if not (l*l<n<h*h and h==l+1 and h<=10): B('between')
                elif 'students chose' in p:
                    m=re.match(r'(\d+) out of (\d+)',p); 
                    if val(a)!=Fr(int(m[1]),int(m[2])): B('quantity')
                elif 'discounted' in p: m=re.findall(r'\d+(?:\.\d+)?',p); w=Fr(m[0])*(1-Fr(m[1])/100); (val(a)==w) or B('disc')
                elif p.startswith('The GST'): m=re.findall(r'\$(\d+\.\d+)',p); (val(a)==Fr(m[0])*11) or B('gstt')
                elif 'before GST' in p: m=re.findall(r'\$([\d.]+)',p); (val(a)==Fr(m[0])*Fr(11,10)) or B('gst')
                elif 'including GST' in p: m=re.findall(r'\$([\d.]+)',p); (val(a)==Fr(m[0])/11) or B('gstc')
                elif 'The new price is then' in p:
                    m=re.match(r'A price of \$([\d.]+) is (\w+) by (\d+)%\. The new price is then (\w+) by (\d+)%',p); k=lambda t,x:1+(1 if t=='increased' else -1)*Fr(int(x),100)
                    (val(a)==Fr(m[1])*k(m[2],m[3])*k(m[4],m[5])) or B('two')
                    if Fr(m[1])*k(m[2],m[3])*100%1 or val(a)*100%1: B('cents')
                elif 'buys an item' in p: m=re.findall(r'\$(\d+\.\d+)',p); w=abs(Fr(m[1])-Fr(m[0]))/Fr(m[1 if 'of the selling price' in p else 0]); (val(a)==w) or B('profit')
                elif 'better value' in p:
                    m=re.findall(r'(\d+)(?: |-)[^$]*\$([\d.]+)',p.replace('pack of ','')); r=[Fr(x[1])/int(x[0]) for x in m]; best='A' if r[0]<r[1] else 'B'
                    if best!=q['correctChoice']: B('best')
                    if not (abs(r[0]-r[1])/min(r)>Fr(39,1000)): B('close')
                elif p.startswith('Will'):
                    m=re.match(r'Will (\d+) (.) ([\d.]+)',p); w=Fr(m[1])*Fr(m[3]) if m[2]=='×' else Fr(m[1])/Fr(m[3])
                    if (w>int(m[1]))!=(q['correctChoice']=='larger'): B('effect')
                elif p.startswith('Classify'):
                    if ('...' in p)!=(q['correctChoice']=='rec'): B('classify')
                elif p.startswith('Write FR'):
                    x=val(re.search(r'FR\[[^\]]*\]',p)[0]); d,k=right.split(', '); per='...' in d
                    if per!=(k=='recurring'): B('kind')
                    if abs(float(x)-float(d.replace('...','')))>(.001 if per else 1e-12): B('decimal')
                    y=x.denominator
                    while y%2==0: y//=2
                    while y%5==0: y//=5
                    if (y>1)!=per: B('really')
                elif p.startswith('Write') and 'recurring decimal notation' in p:
                    d=re.search(r'Write ([\d.]+)\.\.\.',p)[1]; x=float(val(right))
                    if abs(x-float(d))>10**-(len(d.split('.')[1])-1): B('notation')
                    if not (f'{x:.12f}'.startswith(d)): B('notation2')
                    if any(val(y[1])==val(right) for y in q['ch'] if y[0]!=q['correctChoice'] and re.fullmatch(r'REC\[(\d+\.\d*\{\d+\}|[\d.]+)\]',y[1])): B('two right')
                elif p.startswith('Choose the irr'): 
                    for cid,l in q['ch']:
                        if l.startswith('ROOT'):
                            n=int(l[5:-1]); sq=int(n**.5+.5)**2==n
                            if sq==(cid=='root'): B('irr')
                else: B('unchecked')
            except Exception as e: B('EXC '+repr(e)[:60])
    print(sum(tot.values())); print({k:len(v) for k,v in distinct.items()})
    for k,v in list(bad.items())[:12]: print(k,v,str(ex[k][:2])[:420])
    print(pg.errs); b.close()
