# independent check of Algebraic Techniques: sympy works every printed question out again
from h5 import *
import sympy as sp
from collections import Counter
from sympy.parsing.sympy_parser import parse_expr,standard_transformations,implicit_multiplication
N=int(sys.argv[1]) if len(sys.argv)>1 else 20
JS='''(()=>{const T=h=>{const d=document.createElement('div');d.innerHTML=h||'';d.querySelectorAll('.englishUnder').forEach(e=>e.remove());return mathTextFromHTML(d.innerHTML).replace(/\\u00a0/g,' ').trim()};
state.language='%s';const out=[];for(let i=0;i<%d;i++){const l=i%%2?'expected':'basic';const qs=genQuestions(l,60);out.push([l,qs.map(q=>{const own=T(q.ansH);return{type:q.type,form:q.form,kind:q.kind,ask:T(askHTML(q)),k:q.ask[0],box:T(q.box),words:q.words&&T(q.words[lang()]||q.words.en),en:q.words&&T(q.words.en),ans:q.ans,ansH:own,key:q.key,vals:q.tableVals,self:q.mode==='table'?true:judge(q.form==='num'?q.ans:own,q),plain:q.mode==='table'||q.form==='notation'?true:judge(q.ans,q),back:q.box&&q.mode!=='table'?judge(T(q.box),q):null,wrong:q.mode==='table'?false:judge(q.form==='letter'?(q.ans==='x'?'y':'x'):q.form==='num'?String(Number(q.ans)+1):'('+q.ans+')+1',q),hint:q.hint}})])}state.language='en';return JSON.stringify(out)})()'''
V={c:sp.Symbol(c) for c in 'abcdfghkpwxyn'}
def P(t):
    t=t.replace('−','-').replace('×','*').replace('÷','/').replace('²','**2').replace('^','**').replace(' ','')
    t=re.sub(r'(?<=[a-z0-9)])(?=[a-z(])',lambda m:'*',t)
    return parse_expr(t,local_dict=V,evaluate=True) if t else None
def words(d):
    n=[int(x) for x in re.findall(r'\d+',d)]; l=[V[c] for c in re.findall(r'(?<![a-z])([a-z])(?![a-z])',d) if c in V]
    d=d.strip('“”'); v=l[0]
    # "a" is both a pronumeral and a word nobody uses here
    if 'more than twice' in d: return 2*v+n[0]
    if 'less than three times' in d: return 3*v-n[0]
    if 'plus twice' in d: return l[0]+2*l[1]
    if 'multiplied by' in d: return (v+n[0])*n[1]
    if 'half of the sum' in d: return (v+n[0])/sp.Integer(2)
    if 'then' in d and 'added' in d: return v/n[0]+n[1]
    if 'subtracted from' in d: return n[0]-v
    if 'more than' in d or 'increased' in d or 'sum of' in d: return v+n[0]
    if 'less than' in d or 'decreased' in d: return v-n[0]
    if d.startswith('twice'): return 2*v
    if d.startswith('three times'): return 3*v
    if 'product' in d: return n[0]*v
    if 'divided by' in d: return v/sp.Integer(n[0])
    if 'half of' in d: return v/sp.Integer(2)
    raise Exception(d)
bad=[];tot=0;kinds=Counter();dup=Counter();rep=0
def say(w,q): bad.append((w,q['type'],q['ask'],q['box'] or q['words'],q['ans'],q['ansH']))
with sync_playwright() as pw:
    b,c=ctx(pw); pg=open_(c,'alg','?builder=1')
    for lg in('en','fa','ar'):
        for lev,qs in json.loads(E(pg,JS%(lg,N))):
            if len(qs)!=60: bad.append(('short',lev,len(qs)))
            for k,n in Counter(q['key'] for q in qs).items():
                if n>1: dup[k.split('|')[0]]+=n-1
            for q in qs:
                tot+=1; t=q['type']; kinds[t]+=1; box=q['box']
                if re.search(r'undefined|NaN|null|\b1[a-z]|\b0[a-z]|[+−] 0\b|−−|\+ −|--',' | '.join([box or '',q['ansH'],q['words'] or '',q['ask']])): say('odd text',q)
                if q['self'] is not True or q['plain'] is not True: say(f"own answer refused {q['self']} {q['plain']}",q)
                if q['wrong'] is not False: say(f"wrong answer not refused {q['wrong']}",q)
                if q['form'] not in('num','letter') and q['back'] is True: say('question typed back is right',q)
                k=q['k']; A=P(q['ans']) if q['form'] not in('letter',) and t!='pattern_table' else None
                if t!='pattern_table' and q['form']!='letter' and sp.simplify(P(q['ansH'])-A)!=0: say('shown answer differs',q)
                if k in('simplify','expand','expandSimplify'):
                    if sp.simplify(P(box)-A)!=0: say('wrong',q)
                    if t!='alg_frac' and sp.expand(P(box))!=A: say('not finished',q)
                    if t=='alg_frac' and sp.fraction(sp.cancel(P(box)))!=sp.fraction(sp.cancel(A)): say('fraction',q)
                elif k=='factorise':
                    if sp.expand(A)!=sp.expand(P(box)): say('wrong',q)
                    inner=q['ans'][q['ans'].index('(')+1:-1]; cont,pr=sp.Poly(P(inner),*sorted(P(inner).free_symbols,key=str)).primitive()
                    if cont!=1 or any(sp.rem(P(inner),s,s)==0 for s in P(inner).free_symbols): say('not full',q)
                elif k=='rewrite':
                    if sp.simplify(P(box)-A)!=0: say('wrong',q)
                elif k=='evaluate':
                    sub={V[m[0]]:int(m[1].replace('−','-')) for m in re.findall(r'([a-z]) = (−?\d+)',q['ask'])}
                    if P(box).free_symbols!=set(sub) or P(box).subs(sub)!=int(q['ans']): say('value',q)
                elif k=='coefficient':
                    s=[*P(box).free_symbols][0]
                    if P(box).coeff(s)!=int(q['ans']) or str(s) not in q['ask']: say('coefficient',q)
                elif k=='constant':
                    if P(box).as_independent(*P(box).free_symbols)[0]!=int(q['ans']): say('constant',q)
                elif k=='pronumeral':
                    if str([*P(box).free_symbols][0])!=q['ans']: say('letter',q)
                elif k in('everyValue','missingTerm'):
                    L,R=[z.strip() for z in box.split('=')]; f=lambda z:P(re.sub(r'(?<=[0-9])☐|☐(?=[a-z])',lambda m:m.group(0),z).replace('☐','('+q['ans'].replace('*','')+')'))
                    if box.count('☐')!=1 or sp.simplify(f(L)-f(R))!=0: say('box',q)
                    # only one number or term fits, and it is the same for every value
                    if k=='everyValue' and sp.simplify(P(box.split('=')[0 if '☐' in L else 1].strip().replace('☐','(%d)'%(int(q['ans'])+1)))-f(R if '☐' in L else L))==0: say('another one fits',q)
                    if k=='everyValue' and re.search(r'([a-z])\. ',q['ask']) and not re.search(r'[a-z]',box): say('no letter',q)
                elif k=='hcf':
                    X=[P(z.strip()) for z in box.split(',')]; g=sp.gcd(X[0],X[1])
                    if len(X)!=2 or sp.simplify(g-A)!=0: say('hcf',q)
                elif k=='table':
                    if [P(box).subs(V['n'],i) for i in (1,2,3,4)]!=q['vals']: say('table',q)
                elif k=='words':
                    if sp.simplify(words(q['en'])-A)!=0: say('words',q)
                    if lg!='en' and sorted(re.findall(r'\d+',q['words']))!=sorted(re.findall(r'\d+',q['en'])): say('numbers',q)
                    if lg!='en' and sorted(re.findall(r'[a-z]',q['words']))!=sorted(set(re.findall(r'(?<![a-z])[a-z](?![a-z])',q['en']))): say('letters',q)
                else: say('unknown',q)
    TY=[('expand','3*x+12',[('3x+12',True),('12 + 3x',True),('3(x+4)','notExpanded'),('3x+3×4','notSimplest'),('3x + 3x',False),('x+x+x+12','notCollected'),('3x+12=0','noEquals'),('3y+12','letters'),('',"typeFirst"),('3x+','cantRead'),('3x−12',False),('3x + ١٢',True)]),
        ('factor','6*(2*x+3)',[('6(2x+3)',True),('(2x+3)6',True),('(3+2x)×6',True),('12x+18','notProduct'),('2(6x+9)','partialHCF'),('3(4x+6)','partialHCF'),('6(2x−3)',False),('12(x+1.5)','partialHCF')]),
        ('factor','-3*(2*a+3)',[('-3(2a+3)',True),('−3(2a + 3)',True),('3(-2a-3)',True),('-6a-9','notProduct'),('-1(6a+9)','partialHCF')]),
        ('factor','3*x*(2*y+3)',[('3x(2y+3)',True),('3(2xy+3x)','partialHCF'),('x(6y+9)','partialHCF'),('6xy+9x','notProduct'),('x3(2y+3)',True)]),
        ('factor','2*x*(2*x-3)',[('2x(2x-3)',True),('2(2x²-3x)','partialHCF'),('x(4x-6)','partialHCF')]),
        ('simplify','(3*a)/(2*b)',[('3a/(2b)',True),('3a/2b',True),('6a/(4b)','notSimplest'),('1.5a/b',True)]),
        ('simplify','(4*x)/(3)',[('4x/3',True),('8x/6','notSimplest'),('4/3x',True),('1.33x','exact')]),
        ('simplify','15*x^2',[('15x^2',True),('15x²',True),('3x*5x','notSimplest'),('15xx','notSimplest'),('15x2',False)]),
        ('any','x+5',[('x+5',True),('5+x',True),('5x',False)]),('any','(x+6)/2',[('(x+6)/2',True),('x+6/2',False),('0.5(x+6)',True),('x/2+3',True)]),
        ('num','17',[('17',True),('x=17',True),('3*4+5','oneNumber'),('−17',False),('١٧',True),('17.0',True),('abc','oneNumber')])]
    for f,a,ts in TY:
        for s,w in ts:
            g=E(pg,"judge(%s,{form:%s,ans:%s,ask:['simplify']})"%(json.dumps(s),json.dumps(f),json.dumps(a)))
            if w in('?','F'): print('look',f,a,'|',s,'->',g)
            elif g!=w: bad.append(('typed',f+a,s,w,g))
    NT=[('mult','4*x',[('4x',True),('4×x','noTimes'),('4*x','noTimes'),('x4','numberFirst'),('x × 4','noTimes'),('5x',False)]),('power','x^2',[('x²',True),('x^2',True),('x2','usePower'),('xx','usePower'),('x×x','usePower'),('2x',False)]),('bracket','4(x+3)',[('4(x+3)',True),('4×(x+3)','noTimes'),('4x+12','keepBracket'),('(x+3)4',True)]),('divide','x/4',[('x/4',True),('x÷4','asFraction'),('4/x',False),('1/4x',True)]),('two','4*x*y',[('4xy',True),('4yx',True),('4x×y','noTimes'),('x4y','numberFirst')])]
    for k,a,ts in NT:
        for s,w in ts:
            g=E(pg,"judge(%s,{form:'notation',kind:%s,ans:%s,ask:['rewrite']})"%(json.dumps(s),json.dumps(k),json.dumps(a)))
            if g!=w: bad.append(('notation',k+a,s,w,g))
    miss=E(pg,"JSON.stringify(Object.keys(I18N.en.tell).filter(k=>!I18N.fa.tell[k]||!I18N.ar.tell[k]))"); print('missing words',miss)
    b.close()
print(tot,'questions,',len(bad),'faults; repeats',dict(dup)); print(dict(kinds))
seen=Counter()
for x in bad:
    seen[x[:2]]+=1
    if seen[x[:2]]<=2: print(x)
