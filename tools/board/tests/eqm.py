URL='interactive-tools/stage-4/algebra/multi-step-double-numberline/'; HOOK='__MULTI__'
def X(v):
    def g(h):
        p=h.grab('x'); e=h.w2p(v,0); h.path(p,[(p[0]+(e[0]-p[0])*i/8,p[1]) for i in range(1,9)])
    return g
def R(v):
    def g(h):
        p=h.grab('rt'); e=h.w2p(v,0); h.path(p,[(p[0]+(e[0]-p[0])*i/8,p[1]) for i in range(1,9)])
    return g
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
b=lambda t:seq(('b',t))
def m(*t): return seq(*[('b',x) for x in t])
U=('b','Undo')
SOL={(1,'sweet',0):X(4),(1,'sweet',1):m('− 3','÷ 2'),(1,'mild',0):m('+ 2','÷ 3'),(1,'mild',1):m('÷ 2','− 3'),(1,'med',0):m('− 8','÷ 3'),(1,'med',1):seq(('b','+ 3'),('b','÷ 2'),('b','− 3'),X(4)),(1,'spicy',0):m('− 2','× 4'),(1,'spicy',1):m('+ 1','÷ 4'),
(2,'sweet',0):X(4),(2,'sweet',1):m('÷ 3','− 1'),(2,'mild',0):m('Open the brackets','− 8','÷ 2'),(2,'mild',1):m('÷ 4','+ 2'),(2,'med',0):m('Open the brackets'),(2,'med',1):m('÷ 5','− 3'),(2,'spicy',0):m('÷ 2','− 1','÷ 3'),(2,'spicy',1):m('÷ 2','− 5'),
(3,'sweet',0):X(4),(3,'sweet',1):seq(('b','− x'),X(4)),(3,'mild',0):m('− 2x','− 1','÷ 2'),(3,'mild',1):m('− 3x','− 3','÷ 2'),(3,'med',0):m('− x','÷ 3'),(3,'med',1):m('− x','+ 4','÷ 2'),(3,'spicy',0):X(0),(3,'spicy',1):m('− x','− 10','÷ 2'),
(4,'sweet',0):m('− 3','÷ 2','− 1'),(4,'sweet',1):m('− x','+ 2','÷ 3'),(4,'mild',0):m('− 2x','+ 3','÷ 3'),(4,'mild',1):m('Open the brackets','− 2x','− 4'),(4,'med',0):m('− 1','× 3','÷ 2'),(4,'med',1):m('Open the brackets','− x','− 6','÷ 2'),
(4,'spicy',0):m('Open the brackets','− x','+ 3','÷ 2','Undo','Undo','Undo','+ 3','− x','÷ 2'),(4,'spicy',1):m('− 2x','+ 8','÷ 3')}
# the two ends on the page, the equation read from its own words, and whether the answer ever changes
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],L=B.L,q=id=>document.querySelector(`[data-t="${id}"]`),N=t=>parseFloat(t.replace('≈ ','').replace('−','-')),px=c=>+document.querySelector('#gOver .'+c).getAttribute('d').match(/-?[\\d.]+/)[0],eL=L.v(px('eL')),eR=L.v(px('eR'));if(st.gf>0||['eq','l','r'].some(i=>q(i).textContent==='?'))return o;
 if(Math.abs(eL-N(q('l').textContent))>.12)o.push('left end '+eL.toFixed(2)+' said '+q('l').textContent);if(Math.abs(eR-N(q('r').textContent))>.12)o.push('right end '+eR.toFixed(2)+' said '+q('r').textContent);
 const rd=e=>{let t='';e.childNodes.forEach(n=>{t+=n.nodeType===1&&n.classList.contains('bfr')?`((${n.children[0].textContent})/(${n.children[1].textContent}))`:n.textContent});return t},E=rd(q('eq')).replace(/−/g,'-').replace(/(\\d|\\))(?=[x(])/g,'$1*').replace(/-x/g,'-1*x').split('='),f=(t,x)=>Function('x','return '+t)(x);if(Math.abs(f(E[0],st.x)-N(q('l').textContent))>.006)o.push('left of '+q('eq').textContent+' at '+st.x+' said '+q('l').textContent);if(Math.abs(f(E[1],st.x)-N(q('r').textContent))>.006)o.push('right of '+q('eq').textContent);
 if(Math.abs(f(E[0],st.sx)-f(E[1],st.sx))>1e-4)o.push('the answer changed: '+q('eq').textContent+' at '+st.sx);return o}"""
