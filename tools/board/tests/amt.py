URL='interactive-tools/stage-3/number/fraction-of-amount-division/'; HOOK='__ONEPART__'
def to(id,v): 
    def g(h):
        p=h.grab(id); e=h.w2p(v(h.st()) if callable(v) else v,0); h.path(p,[(p[0]+(e[0]-p[0])*i/8,p[1]) for i in range(1,9)])
    return g
W=lambda w:to('wh',w); CU=lambda d:to('cu',lambda s:s['w']/d); N=lambda n:to('pt',lambda s:n*s['w']/s['d'])
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
W2=lambda i,w:to('w%d'%i,w); C2=lambda i,d:to('c%d'%i,lambda s:s['w%d'%i]/d); P2=lambda i,n:to('p%d'%i,lambda s:n*s['w%d'%i]/s['d%d'%i])
SOL={(1,'sweet',0):seq(CU(4),N(3)),(1,'sweet',1):seq(CU(5)),(1,'mild',0):seq(CU(3),N(2)),(1,'mild',1):seq(W(28)),(1,'med',0):seq(W(35),CU(5),N(2)),(1,'med',1):seq(W(36)),(1,'spicy',0):seq(W(36),CU(6)),(1,'spicy',1):seq(W(30),N(5)),
(2,'sweet',0):seq(N(5)),(2,'sweet',1):seq(N(4)),(2,'mild',0):seq(N(6)),(2,'mild',1):seq(W(30),CU(5),N(6)),(2,'med',0):seq(W(25)),(2,'med',1):seq(N(4),N(1),W(30),('own1',)) ,(2,'spicy',0):seq(N(11)),(2,'spicy',1):seq(N(10)),
(3,'sweet',0):[('t','g1'),('t','g2')],(3,'sweet',1):seq(P2(2,2)),(3,'mild',0):seq(C2(2,3),P2(2,1),W2(2,30)),(3,'mild',1):seq(W2(1,10)),(3,'med',0):seq(W2(1,12),C2(1,4),P2(1,3)),(3,'med',1):seq(W2(1,24),W2(2,36)),(3,'spicy',0):seq(W2(1,27)),(3,'spicy',1):seq(C2(1,4),P2(1,3),W2(2,12))}
SOL[(2,'med',1)]=seq(N(5),W(25),CU(5),N(4))
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],r=[...document.querySelectorAll('#gUnder rect')],k=B.L.k,N=(a,b,e)=>Math.abs(a-b)<(e||.06),t=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?parseFloat(e.textContent.replace('≈','')):NaN};
 if(B.S.tab<3){const a=r.find(e=>e.getAttribute('fill')==='#bfdbfe'),v=a?a.getAttribute('width')/k:0,g=t('g');if(!isNaN(g)&&!N(v,g,.15))o.push('bar '+v.toFixed(2)+' said '+g);if(!isNaN(t('o'))&&!N(t('o'),st.w/st.d,.011))o.push('one part')}
 else [['#bfdbfe','g1'],['#fed7aa','g2']].forEach(([c,id])=>{const a=r.find(e=>e.getAttribute('fill')===c),v=a?a.getAttribute('width')/k:0,g=t(id);if(!isNaN(g)&&!N(v,g,.15))o.push(id+' '+v.toFixed(2)+' said '+g)});return o}"""
