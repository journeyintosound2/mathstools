# multiple choice: right answers that stand out by kind, two right answers written differently, options equal in value
import json,re,sys,collections,math
D=json.load(open(sys.argv[1])); N=int(sys.argv[2]) if len(sys.argv)>2 else 2; F=collections.defaultdict(list)
SUP=str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹⁻','0123456789-')
def kind(o):
    k=set()
    w=re.findall(r'[A-Za-z]{3,}',o)
    if re.search(r'\d',o): k.add('dig')
    if '=' in o: k.add('eq')
    k.add('w0' if not w else 'w1' if len(w)<3 else 'w3' )
    if ':' in o and re.search(r'\d\d:\d\d',o): k.add('time')
    return frozenset(k)
def val(o):
    s=o.replace('−','-').replace('×','*').replace('÷','/').replace('·','*').replace(' ','').replace(',','')
    s=re.sub(r'([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)',lambda m:'**('+m[1].translate(SUP)+')',s)
    s=re.sub(r'^\$','',s); 
    if re.search(r'[A-Za-z√π%°]',s.replace('e','E')): 
        s=re.sub(r'√(\d+)',r'sqrt(\1)',s); s=re.sub(r'√\(',r'sqrt(',s); s=s.replace('π','PI')
        s=re.sub(r'(\d)(sqrt|PI|[a-z](?![a-z]))',r'\1*\2',s); s=re.sub(r'\)\(',')*(',s); s=re.sub(r'(\d|\b[a-z])\(',r'\1*(',s)
        s=re.sub(r'(?<![a-zA-Z])([a-z])([a-z])(?![a-zA-Z(])',r'\1*\2',s)
    s=re.sub(r'(\d)\(',r'\1*(',s).replace(')(',')*(')
    if '=' in s:
        p=s.split('=');  s='('+p[0]+')-('+p[1]+')' if len(p)==2 else s
    r=[]
    for z in ((1.37,2.11,.73),(2.9,1.23,3.1)):
        env={c:z[i%3]+i*.17 for i,c in enumerate('abcdfghijklmnopqrstuvwxyz')}; env.update(sqrt=math.sqrt,PI=math.pi,E=math.e,e=1.9)
        r.append(round(float(eval(s,{'__builtins__':{}},env)),8))
    return tuple(r)
for f,v in D.items():
    for t,x in v['T'].items():
        for q in x['L']:
            if q.get('m')!='mc' or any(q['oh']): continue
            O=q['o']; c=q['c']; k=(f.replace('online-quizzes/',''),t)
            ks=[kind(o) for o in O]; diff=sum(ks[i]!=ks[c] for i in range(len(O)))
            if len(O)>2 and diff==len(O)-1: F[('stands out',)+k].append(q)
            st=[tuple(sorted(re.split(r'\s*(?:,(?![^(]*\))| and | or )\s*',o))) for o in O]
            if len(set(st))<len(st): F[('same set twice',)+k].append(q)
            vs={}
            for i,o in enumerate(O):
                try:
                    z=val(o)
                    if z in vs: F[('equal in value',)+k].append(q); break
                    vs[z]=i
                except Exception: pass
want=sys.argv[3].split(',') if len(sys.argv)>3 else None
for (w,f,t),l in sorted(F.items()):
    if want and w not in want: continue
    print(f'[{w}] {f} · {t} x{len(l)}/{len(D["online-quizzes/"+f]["T"][t]["L"])}')
    for q in l[:N]: print('    ',q['p'][:170],'||',q['o'],'=>',q['o'][q['c']])
