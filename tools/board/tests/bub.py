import re
URL='interactive-tools/stage-4/algebra/collecting-like-terms/'; HOOK='__KIND__'
def P(w):
    m=re.match(r'^(-?\d*)(.*)$',w); return (1 if m[1]=='' else -1 if m[1]=='-' else int(m[1]), m[2] or '1')
def find(h,w,no=None):
    c,k=P(w); L=[t for t in h.st()['L'] if t['c']==c and t['k']==k and t['id']!=no]; assert L,('no '+w,[ (t['c'],t['k']) for t in h.st()['L']]); return L[0]
def J(a,b):                        # drag term a on to term b
    def f(h): x=find(h,a); y=find(h,b,x['id']); h.to(x['id'],y['x'],y['y'])
    return f
def rest(h):                       # join everything that can be joined, one drag at a time
    for _ in range(9):
        L=h.st()['L']; b=lambda k:'xy' if k=='yx' else k; pr=[(u,v) for i,u in enumerate(L) for v in L[i+1:] if b(u['k'])==b(v['k'])]
        if not pr: return
        u,v=pr[0]; h.to(u['id'],v['x'],v['y'])
def bin_(w): return lambda h:h.by(find(h,w)['id'],.5-find(h,w)['x'],1-find(h,w)['y']+h.ev('45/B.Z.H'))
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
b=lambda t:('b',t)
SOL={(1,'sweet',0):seq(rest),(1,'sweet',1):seq(J('4x','3y')),(1,'mild',0):seq(rest),(1,'mild',1):seq(b('Try numbers'),rest),(1,'med',0):seq(bin_('3x')),(1,'med',1):seq(J('5x','3y')),(1,'spicy',0):seq(b('Split a term'),b('Split a term'),b('Split a term'),b('Split a term'),rest),(1,'spicy',1):seq(bin_('5'),bin_('4y')),
(2,'sweet',0):seq(rest),(2,'sweet',1):seq(J('4x','-4x')),(2,'mild',0):seq(rest),(2,'mild',1):seq(rest),(2,'med',0):seq(bin_('5x')),(2,'med',1):seq(bin_('3x')),(2,'spicy',0):seq(rest,b('Try numbers')),(2,'spicy',1):seq(bin_('2x')),
(3,'sweet',0):seq(J('3xx','2x')),(3,'sweet',1):seq(rest),(3,'mild',0):seq(J('2yx','3xy')),(3,'mild',1):seq(rest),(3,'med',0):seq(b('x back to 0'),b('x + 1')),(3,'med',1):seq(bin_('-x')),(3,'spicy',0):seq(rest),(3,'spicy',1):seq(J('4xy','-4yx'))}
# the terms on the board are worth what the sentence says, and nothing changes its worth but throwing one away
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],V={x:3.7,y:1.9},w=t=>{let v=0;const T=t.replace(/−/g,'-').replace(/\\s+/g,'');if(T==='0')return 0;(T.match(/[+-]?[^+-]+/g)||[]).forEach(m=>{const q=m.match(/^([+-]?)(\\d*)(.*)$/),c=(q[1]==='-'?-1:1)*(q[2]===''?1:+q[2]);v+=c*({'':1,x:V.x,y:V.y,'x²':V.x*V.x,'y²':V.y*V.y,xy:V.x*V.y,yx:V.x*V.y})[q[3]]});return v},tx=[...document.querySelectorAll('#gOver text')].map(e=>e.textContent).filter(t=>!/^=/.test(t)),T=id=>document.querySelector(`[data-t="${id}"]`).textContent,sum=tx.reduce((s,t)=>s+w(t),0);if(T('e')!=='?'&&Math.abs(w(T('e'))-sum)>1e-6)o.push('terms '+sum.toFixed(2)+' said '+T('e'));if(!(B.g.bin>0)&&T('e')!=='?'&&Math.abs(w(T('o'))-sum)>1e-6)o.push('changed: '+T('o')+' -> '+T('e'));return o}"""
