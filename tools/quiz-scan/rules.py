import json,re,sys,collections
D=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/quiz-scan/gen.json'))
F=collections.defaultdict(list)
def add(k,f,t,q,x=''): F[(k,f.replace('online-quizzes/',''),t)].append((q,x))
PIC=re.compile(r"\b(shown|diagram|picture|graph shows|graph below|the graph|graphs? of .* (is|are) shown|below|above|drawn|figure|sketch|this (shape|solid|graph|angle|figure|triangle|network|spinner|plot|clock|map|grid|number line|ruler|table|container|object|pattern)|these (shapes|solids|graphs|objects|pictures)|the (table|spinner|network|number line|clock|scale|map|ruler|grid|dot plot|box plot|histogram|column graph|tree|venn))\b",re.I)
DO=re.compile(r"\b(draw|sketch|write|explain|describe|show|list|label|shade|colour|plot|construct|copy|justify|give a reason|state why|circle|tick|prove|complete)\b",re.I)
n=0
for f,v in D.items():
    for t,x in v['T'].items():
        for q in x['L']:
            n+=1
            if 'err' in q: add('gen fail',f,t,q); continue
            has=q['d'] or q['raw'] or any(q['oh']) or q['m'] in('plot','nline'); tab='⟦table' in q['p']; txt=q['p']+' '+' '.join(q['o'])+' '+(' '.join(q['f']) if q['f'] else '')
            s=q['s']
            if s:
                sp=[s['d']]+[z['d'] for z in s['sub']]; pics=[z for z in sp if z]; tabs=s['t']+sum(z['t'] for z in s['sub'])
                if pics and not has: add('picture left out',f,t,q,str(pics))
                if s['d'] and any(z['d'] and z['d']!=s['d'] for z in s['sub']): add('two pictures in the source',f,t,q,str(sp)+' -> '+str(q['d'])+(' +svg' if q['raw'] else ''))
                if tabs and not tab and 'table' not in str(q['d']): add('table left out',f,t,q)
            if not has and not tab and PIC.search(q['p']): add('words speak of a picture',f,t,q)
            if q['m'] in('mc','tf','num') and DO.search(q['p']): add('asks to do what a screen cannot',f,t,q)
            if re.search(r'undefined|NaN|\[\[|\]\]|\[object|\bnull\b|Infinity|\$\{|\{\w+\}',txt+q['a']+q['w']): add('junk',f,t,q)
            if re.search(r'(?<![\d.])1[a-wyz]\b(?!\w)|\+ −|− −|\+ -|--|\( | \)| ,|\.\.(?!\.)|\?\?|\? \?|,\.|\.,|:\.',txt+' '+q['w']): add('untidy text',f,t,q,re.search(r'(?<![\d.])1[a-wyz]\b(?!\w)|\+ −|− −|\+ -|--|\( | \)| ,|\.\.(?!\.)|\?\?|\? \?|,\.|\.,|:\.',txt+' '+q['w'])[0])
            if q['m']=='mc':
                O=q['o'];
                if len(set(O))!=len(O) and not any(q['oh']): add('same option twice',f,t,q)
                if len(O)<2: add('one option',f,t,q)
                nz=lambda z:re.sub(r'[^\w.%°/−-]','',z.lower())
                if not any(q['oh']) and len(set(map(nz,O)))!=len(O): add('options the same but for signs',f,t,q)
                L=[len(z) for z in O]; c=q['c']
                if max(L)>14 and L[c]>1.9*max([l for i,l in enumerate(L) if i!=c] or [99]): add('right answer much longer',f,t,q)
                if re.search(r'\bpart \(|\(a\)|\(b\)',txt): add('speaks of another part',f,t,q)
                if re.match(r'^[A-F]$',q['a']) and not has: add('letters with no picture',f,t,q)
            if re.search(r'\((a|b|c|i|ii)\)',q['p']): add('part letters in the question',f,t,q)
            if q['a'].startswith('ERR') or not q['a'].strip(): add('no answer text',f,t,q)
if __name__=='__main__':
    print(n,'questions'); K=collections.Counter(k[0] for k in F); print(K)
    want=sys.argv[2].split(',') if len(sys.argv)>2 else K
    m=int(sys.argv[3]) if len(sys.argv)>3 else 1
    for (k,f,t),L in F.items():
        if k in want or any(k.startswith(w) for w in want):
            for q,x in L[:m]: print(f"[{k}] {f} · {t} x{len(L)} {x}\n     {q.get('p','')[:330]} || {q.get('m')} {q.get('o') or q.get('f') or ''} => {q.get('a','')[:120]}")
