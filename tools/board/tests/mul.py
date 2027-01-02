URL='interactive-tools/stage-4/number/multiplying-fractions-area-model/'; HOOK='__PART__'
def drag(id,f):                    # slide a handle along its own way, to a fraction of the whole
    def g(h):
        p=h.grab(id); a=h.ev("(B.last().hands.find(h=>h.id==='%s'))"%id); L=h.ev('({k:B.L.k,x0:B.L.x0,y0:B.L.y0})'); b=h.p.evaluate("()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.left,r.top]}"); e=(b[0]+L['x0']+f*L['k'],p[1]) if id=='ex' else (p[0],b[1]+L['y0']-f*L['k']); h.path(p,[(p[0]+(e[0]-p[0])*i/8,p[1]+(e[1]-p[1])*i/8) for i in range(1,9)])
    return g
X=lambda n,d:drag('ex',n/d); Y=lambda n,d:drag('ey',n/d)
def across(d): return lambda h:[h.press('+ across' if h.st()['b']<d else '− across') for _ in range(abs(h.st()['b']-d))]
def up(d): return lambda h:[h.press('+ up' if h.st()['d']<d else '− up') for _ in range(abs(h.st()['d']-d))]
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
def mk(a,b,c,d): return seq(across(b),up(d),X(a,b),Y(c,d))
K=('k',)
SOL={(1,'sweet',0):mk(1,2,1,2),(1,'sweet',1):mk(1,2,1,3),(1,'mild',0):mk(3,4,2,3),(1,'mild',1):seq(('b','Swap them')),(1,'med',0):seq(mk(1,2,1,3),K,mk(1,4,2,3),K),(1,'med',1):mk(3,4,2,3),(1,'spicy',0):seq(Y(5,5)),(1,'spicy',1):mk(3,8,2,3),
(2,'sweet',0):mk(3,2,1,2),(2,'sweet',1):seq(Y(3,2)),(2,'mild',0):mk(3,2,2,3),(2,'mild',1):mk(5,2,3,2),(2,'med',0):seq(mk(3,2,2,3),K,mk(4,3,3,4),K),(2,'med',1):mk(6,5,5,4),(2,'spicy',0):seq(X(3,2),Y(3,2)),(2,'spicy',1):mk(5,2,4,5),
(3,'sweet',0):seq(X(5,10),Y(5,10)),(3,'sweet',1):seq(X(1,10),Y(1,10)),(3,'mild',0):seq(X(6,10),Y(4,10),K,X(3,10),Y(8,10),K),(3,'mild',1):seq(X(3,10),Y(3,10)),(3,'med',0):seq(X(3,10),Y(3,10)),(3,'med',1):seq(X(8,10),Y(8,10)),(3,'spicy',0):seq(X(5,10),Y(8,10)),(3,'spicy',1):seq(Y(5,10))}
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],r=[...document.querySelectorAll('#gUnder rect')],g=r.find(e=>e.getAttribute('fill')==='#86efac'),k=B.L.k,ar=g.getAttribute('width')*g.getAttribute('height')/k/k,T=document.querySelector('[data-t=g]'),f=T.querySelector('.bfr'),v=T.textContent==='?'?NaN:f?(+f.children[0].textContent)/(+f.children[1].textContent):parseFloat(T.textContent);if(!isNaN(v)&&Math.abs(v-ar)>.012)o.push('green '+ar.toFixed(3)+' said '+v);return o}"""
