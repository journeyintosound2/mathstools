from h5 import *
from collections import Counter
def ev(t): return eval(t.replace('−','-').replace('×','*').replace('÷','/'))
with sync_playwright() as pw:
    b,c=ctx(pw)
    pg=open_(c,'int','?builder=1'); bad=Counter(); tot=Counter(); sizes=Counter()
    for t in ['place','calc','ineq','order','mult','div','place_ce','calc_ce','comp_ce','signs_ce','oop_ce']:
        for r in range(40):
            qs=json.loads(E(pg,"(()=>{selectedTypes=['%s'];totalQuestions=60;reseed();return JSON.stringify(buildQuestions())})()"%t))
            sizes[(t,len(qs))]+=1
            for q in qs:
                tot[t]+=1
                if 'prompt' in q:
                    if re.search(r'undefined|NaN|-\d',q['prompt']): bad[(t,'text',q['prompt'])]+=1
                    if ev(q['prompt'])!=int(q['answer']): bad[(t,'ans',q['prompt'],q['answer'])]+=1
                    if t=='calc' and not -20<=int(q['answer'])<=20: bad[(t,'range')]+=1
                elif t=='comp_ce':
                    l,r2=ev(q['leftText']),ev(q['rightText']); 
                    if ('<' if l<r2 else '>' if l>r2 else '=')!=q['sym']: bad[(t,q['leftText'],q['rightText'])]+=1
                elif t=='ineq':
                    if ('<' if q['a']<q['b'] else '>' if q['a']>q['b'] else '=')!=q['sym']: bad[t]+=1
                elif t=='order':
                    if q['answer']!=sorted(q['shown'],reverse=q['dir']!='ascending') or len(set(q['shown']))!=5: bad[t]+=1
                elif t=='place_ce':
                    if q['answer'] in q['labels'] or q['answer']%q['step']: bad[t]+=1
    print(sum(tot.values()),dict(tot)); print('bad',list(bad.items())[:10]); print([k for k in sizes if k[1]!=60]); print(pg.errs); b.close()
