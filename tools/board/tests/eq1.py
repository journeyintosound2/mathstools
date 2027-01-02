URL='interactive-tools/stage-4/algebra/double-numberline/'; HOOK='__ONE__'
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
SOL={(1,'sweet',0):X(7),(1,'sweet',1):b('− 5'),(1,'mild',0):b('+ 4'),(1,'mild',1):seq(('b','+ 3'),X(8)),(1,'med',0):R(13),(1,'med',1):X(-4),(1,'spicy',0):seq(('b','− 2.5'),X(3.5)),(1,'spicy',1):b('+ 3'),
(2,'sweet',0):X(4),(2,'sweet',1):b('÷ 3'),(2,'mild',0):b('÷ 5'),(2,'mild',1):b('− 4'),(2,'med',0):X(2.5),(2,'med',1):seq(('b','÷ 6'),X(3)),(2,'spicy',0):X(-4),(2,'spicy',1):b('÷ 5'),
(3,'sweet',0):X(12),(3,'sweet',1):b('× 4'),(3,'mild',0):b('× 3'),(3,'mild',1):X(14),(3,'med',0):b('× 4'),(3,'med',1):seq(('b','× 5'),X(20)),(3,'spicy',0):X(-6),(3,'spicy',1):seq(('b','× 3'),('b','÷ 2')),
(4,'sweet',0):b('− 3'),(4,'sweet',1):b('÷ 3'),(4,'mild',0):b('+ 6'),(4,'mild',1):b('× 6'),(4,'med',0):b('÷ 2'),(4,'med',1):b('− 9'),(4,'spicy',0):b('÷ −1'),(4,'spicy',1):b('÷ 0.5')}
# the two ends on the page, the equation read from its own words, and whether the answer ever changes
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],L=B.L,q=id=>document.querySelector(`[data-t="${id}"]`),N=t=>parseFloat(t.replace('≈ ','').replace('−','-')),px=c=>+document.querySelector('#gOver .'+c).getAttribute('d').match(/-?[\\d.]+/)[0],eL=L.v(px('eL')),eR=L.v(px('eR'));if(st.gf>0||['eq','l','r'].some(i=>q(i).textContent==='?'))return o;
 if(Math.abs(eL-N(q('l').textContent))>.12)o.push('left end '+eL.toFixed(2)+' said '+q('l').textContent);if(Math.abs(eR-N(q('r').textContent))>.12)o.push('right end '+eR.toFixed(2)+' said '+q('r').textContent);
 const rd=e=>{let t='';e.childNodes.forEach(n=>{t+=n.nodeType===1&&n.classList.contains('bfr')?`((${n.children[0].textContent})/(${n.children[1].textContent}))`:n.textContent});return t},E=rd(q('eq')).replace(/−/g,'-').replace(/(\\d|\\))(?=[x(])/g,'$1*').replace(/-x/g,'-1*x').split('='),f=(t,x)=>Function('x','return '+t)(x);if(Math.abs(f(E[0],st.x)-N(q('l').textContent))>.006)o.push('left of '+q('eq').textContent+' at '+st.x+' said '+q('l').textContent);if(Math.abs(f(E[1],st.x)-N(q('r').textContent))>.006)o.push('right of '+q('eq').textContent);
 if(Math.abs(f(E[0],st.sx)-f(E[1],st.sx))>1e-4)o.push('the answer changed: '+q('eq').textContent+' at '+st.sx);return o}"""
