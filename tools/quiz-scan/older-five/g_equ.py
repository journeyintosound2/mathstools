# independent check of the Equations quiz: every printed equation is worked out again from the page's own words
from h5 import *
import math
from fractions import Fraction as Fr
from collections import Counter
N=int(sys.argv[1]) if len(sys.argv)>1 else 40
JS='''(()=>{const T=h=>{const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('.englishUnder').forEach(e=>e.remove());d.querySelectorAll('.frac').forEach(f=>{f.replaceWith('('+f.querySelector('.top').textContent+')/('+f.querySelector('.bottom').textContent+')')});d.querySelectorAll('sup').forEach(f=>f.replaceWith('^'+f.textContent));return d.textContent.replace(/\\u00a0|\\u200a/g,' ').trim()};
state.language='%s';const out=[];for(let i=0;i<%d;i++){const l=i%%2?'expected':'basic';const ids=TYPES.filter(t=>t.level===l).map(t=>t.id);const qs=genQuestions(l,60,ids);out.push([l,qs.map(q=>({type:q.type,mode:q.mode,box:T(questionBoxHTML(q)),fml:q.type==='formula'?(()=>{const d=document.createElement('div');d.innerHTML=questionBoxHTML(q);const s=d.querySelector('.fLine'),g=s.textContent;s.remove();return [d.textContent,g]})():null,raw:questionBoxHTML(q),ans:q.answerText,ansH:T(q.answerHTML),tf:q.tf,root:q.root,choices:(q.choices||[]).map(T),right:q.correctChoice&&T(q.correctChoice),key:q.key,en:q.descriptionObj&&q.descriptionObj.d}))])}state.language='en';return JSON.stringify(out)})()'''
def ev(e,v,x):
    e=e.replace('−','-').replace('²','**2').replace('^','**')
    e=re.sub(r'(\d)\s*\(',r'\1*(',e); e=re.sub(r'(\d)\s*%s'%v,r'\1*%s'%v,e)
    e=re.sub(r'\d+',lambda m:'Fr(%s)'%m[0],e).replace('**Fr(2)','**2').replace('**Fr(3)','**3')
    return eval(e,{'Fr':Fr,v:Fr(x)})
def holds(eq,x):
    l,r=eq.split('='); v=(re.findall('[a-z]',eq) or ['x'])[0]
    return ev(l,v,x)==ev(r,v,x)
def desc(d):   # the equation's answer worked out from the English sentence alone
    n=[int(t) for t in re.findall(r'\d+',d)]
    if 'friends each buy' in d: return Fr(n[2]-n[1],n[0]) if 'share' in d else Fr(n[2],n[0])-n[1]
    if 'plus' in d: return Fr(n[1]-n[0])
    if 'minus' in d: return Fr(n[1]+n[0])
    for w,k in (('Half',2),('third',3),('quarter',4)):
        if w in d: return Fr(k*n[0])
    if d.startswith('Double'): return Fr(n[0],2)
    if d.startswith('Three times'): return Fr(n[0],3)
    if 'is multiplied by' in d and 'then '+str(n[1]) in d and d.startswith('A number'): return Fr(n[2]-n[1],n[0])
    if 'is added to a number' in d: return Fr(n[2],n[1])-n[0]
    if d.startswith('A number is divided'): return Fr((n[2]+n[1])*n[0])
    if 'is subtracted from a number' in d: return Fr(n[2]*n[1]+n[0])
    raise Exception(d)
def word(t):
    n=[int(a.replace('−','-')) for a in re.findall(r'−?\d+',t)]
    if 'thinks of' in t: return Fr(n[2]-n[1],n[0])
    if 'taxi' in t: return Fr(n[2]-n[0],n[1])
    if 'tickets' in t: return Fr(n[2]-n[1],n[0])
    if 'rectangle' in t: return Fr(n[1],2)-n[0]
    if 'consecutive' in t: return Fr(n[0]-1,2)
    raise Exception(t)
bad=[]; tot=0; dup=Counter(); kinds=Counter()
def say(q,w): bad.append((w,q['type'],q['box'][:120],q['ans'],q['ansH'][:60]))
with sync_playwright() as pw:
    b,c=ctx(pw); pg=open_(c,'equ')
    for lang in ('en','fa','ar'):
        for lev,qs in json.loads(E(pg,JS%(lang,N))):
            if len(qs)!=60: bad.append(('short paper',len(qs)))
            ks=Counter(q['key'] for q in qs)
            for k,n in ks.items():
                if n>1: dup[k.split('|')[0]]+=n-1
            for q in qs:
                tot+=1; t=q['type']; box=q['box']
                if re.search(r'undefined|NaN|null|\b1[a-z]\b|[+−] 0\b|\.\d{3}|--|−−|\+ −|- ',box+' | '+q['ansH']): say(q,'odd text')
                if re.search(r'-\d',box+q['ansH']+' '.join(q['choices'])): say(q,'hyphen')
                if t in('quad_count','quad_exact','quad_dec'):   # c worked out from the equation on the page
                    m=re.fullmatch(r'\s*(\d*)x² = (−?\d+)\s*',box); cc=Fr(int(m[2].replace('−','-')),int(m[1] or 1)); rt=math.sqrt(abs(cc)); kinds[t]+=1
                    if t=='quad_count':
                        w='0' if cc<0 else '1' if cc==0 else '2'
                        if q['right']!=w or q['choices']!=['0','1','2'] or q['ans']!=w: say(q,'count')
                        kinds['count '+w]+=1
                    elif t=='quad_exact':
                        val=lambda s:(lambda z:round((math.sqrt(float(z[2])) if z[1] else float(z[2])),4) if s.startswith('x = ±') else -round((math.sqrt(float(z[2])) if z[1] else float(z[2])),4))(re.search(r'(√?)([\d.]+)$',s))
                        if q['right']!=f'x = ±√{cc}' or rt==int(rt) or len({val(s) for s in q['choices']})!=4: say(q,'exact')
                    else:
                        if q['ans']!=f'±{rt:.2f}' or abs(q['root']-round(rt,2))>1e-9 or f'{rt:.2f}'.endswith('.00'): say(q,'decimal')
                elif t=='formula':
                    f,g=q['fml']; env={}; want=None
                    for z in g.split(','):
                        k,v=[s.strip() for s in z.split('=')]
                        if v=='?': want=k
                        else: env[k]=Fr(int(v))
                    env[want]=Fr(int(q['ans'])); kinds['formula '+f+(' subject' if f.startswith(want) else '')]+=1
                    L=f.replace('½','(1/2)'); l,rr=L.split('=')
                    e=re.sub(r'(?<=[\d)a-z])(?=[a-z(])','*',rr.strip()); e=re.sub(r'\d+',lambda m:'Fr(%s)'%m[0],e)
                    if eval(e,{'Fr':Fr,**env})!=env[l.strip()] or int(q['ans'])<=0: say(q,'formula')
                elif q['mode'] in('input','quad') and t!='word_problems':
                    if q['mode']=='quad':
                        r=q['root']
                        if not(holds(box,r) and holds(box,-r) and r>0): say(q,'wrong')
                    elif not holds(box,int(q['ans'])): say(q,'wrong')
                    if lev=='basic' and '−' in q['ans']+box.split('=')[1]+box.split('=')[0].replace(' − ',''): kinds['neg '+t]+=1
                elif t=='word_problems':
                    if lang=='en':
                        kinds[box.split()[0]]+=1
                        if word(box)!=int(q['ans']): say(q,'word wrong')
                    eq=q['ansH'].split(',')[0]
                    if not holds(eq,int(q['ans'])): say(q,'word eq')
                elif t=='representing':
                    x=desc(q['en']); r=q['right']
                    if not holds(r,x): say(q,'desc')
                    if len(set(q['choices']))!=4: say(q,'same choice')
                    for ch in q['choices']:
                        if ch!=r and holds(ch,x): say(q,'second right '+ch)
                    if set(re.findall(r'\d+',box))!=set(re.findall(r'\d+',q['en'])) and lang!='en' and not re.search('Half|One|Double|Three',q['en']): say(q,'numbers differ')
                else:
                    m=re.search(r'x = (−?\d+)\D+?\s(\S.*=\s*−?\d*[a-z]?.*)$',box) if lang=='en' else None
                    ex=re.findall(r'<span class="expr" dir="ltr">(.*?)</span>(?=\s|\u200a|&|؟|\?|$)',q['raw'])
                    x=re.search(r'x = (−?\d+)',box); 
                    if lang=='en':
                        eq=box.split('a solution to')[1].strip(' ?')
                        if holds(eq,int(x[1].replace('−','-')))!=q['tf']: say(q,'tf '+eq)
    # typed forms
    F=[('input',{'answerText':'5'},[('5',True),(' x = 5',True),('5.0',True),('+5',True),('5=x',True),('n=5',True),('٥',True),('۵',True),('',"typeFirst"),('x','oneNumber'),('five','oneNumber'),('5 or 6','oneNumber'),('−5',False),('6',False),('x=5.1',False),('10/2','oneNumber'),('5x','oneNumber')]),
       ('input',{'answerText':'-7'},[('−7',True),('-7',True),('x = −7',True),('x=- 7',True),('7',False)]),
       ('word',{'answerText':'6'},[('6 km',True),('6 tickets',True),('$6',True),('x = 6 cm',True),('6.',True),('7',False),('6 كيلومتر',True)]),
       ('quad',{'root':6},[('±6',True),('+-6',True),('+/-6',True),('+ or - 6','twoNumbers'),('6,-6',True),('x=6 or x=−6',True),('x = 6, x = -6',True),('-6 6',True),('6 -6',True),('x=±6',True),('6 and −6',True),('6',False),('-6',False),('±7',False),('6,6',False),('36','x'),('6 أو −6',True),('6 یا −6',True),('±6.0',True),('x','twoNumbers')])]
    F+=[('quad',{'root':3.16,'exact':10**.5,'dp':2},[('±3.16',True),('3.16 or -3.16',True),('x ≈ 3.16, x ≈ −3.16',True),('3.162 or -3.162',True),('±3.2','twoPlaces'),('±3',False),('3.16',False),('±3.17',False),('±5',False),('√10','twoPlaces'),('±3.1',False)]),('quad',{'root':2.5,'exact':2.498,'dp':2},[('±2.5',True),('±2.50',True),('±2',False)])]
    for kind,q,tests in F:
        for s,w in tests:
            g=E(pg,"answerOK(%s,Object.assign({mode:%s,type:%s},%s))"%(json.dumps(s),json.dumps('quad' if kind=='quad' else 'input'),json.dumps('word_problems' if kind=='word' else 'x'),json.dumps(q)))
            if w=='x': continue
            if g!=w: bad.append(('typed',kind,s,w,g))
    b.close()
print(tot,'questions,',len(bad),'faults; repeats',dict(dup)); print(dict(kinds))
seen=Counter()
for x in bad:
    seen[(x[0],x[1])]+=1
    if seen[(x[0],x[1])]<=3: print(x)
