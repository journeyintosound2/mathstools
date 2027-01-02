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
# ---- tab 1, Slide it ----
def hold(h,v,id='h'):                    # drag the handle (or the flag) to a place on the line
    p=h.grab(id); e=h.w2p(v,0); h.path(p,[(p[0]+(e[0]-p[0])*i/10,p[1]) for i in range(1,11)]); h.p.wait_for_timeout(20)
S=lambda v,id='h':(lambda h:hold(h,v,id))
SLCHECK=r"""(H)=>{const B=window[H],st=B.T().st,o=[],L=B.L,T=i=>document.querySelector(`[data-t="${i}"]`),rd=e=>{let t='';e.childNodes.forEach(n=>{t+=n.nodeType===1&&n.classList.contains('bfr')?`((${n.children[0].textContent})/(${n.children[1].textContent}))`:n.textContent});return t},ev=(t,x)=>{t=t.replace(/−/g,'-').replace(/’/g,'').replace(/(\d|\))\s*(?=[x(])/g,'$1*').replace(/-x/g,'-1*x');return Function('x','return '+t)(x)};
 if(st.X!==0&&T('e').textContent!=='?'){const l=ev(rd(T('e')),st.X);if(T('r').textContent!=='?'&&Math.abs(l-ev(rd(T('r')),0))>.006)o.push('not true: '+T('e').textContent+' = '+T('r').textContent+' at '+st.X);const h=B.last().hands.find(z=>z.id==='h');if(!B.S.drag&&Math.abs(L.v(h.x)-l)>.02)o.push('handle at '+L.v(h.x).toFixed(2)+' said '+l)}
 /* every name above the line is over its own number below it */
 const X=e=>+e.getAttribute('x'),Y=e=>+e.getAttribute('y'),t=[...document.querySelectorAll('#gOver text')],up=t.filter(e=>/x/.test(e.textContent)&&!/^[−+×÷]\s/.test(e.textContent)&&!/\?$/.test(e.textContent)),dn=t.filter(e=>/^[−\d.\/]+$/.test(e.textContent)&&Y(e)>L.y&&Y(e)<L.y+80);
 up.filter(e=>Y(e)>40&&Y(e)<L.y).forEach(e=>{const v=L.v(X(e)),l=ev(e.textContent,st.X);if(X(e)>95&&X(e)<B.V.W-95&&Math.abs(v-l)>.03)o.push(e.textContent+' is at '+v.toFixed(2)+' but is '+l)});dn.forEach(e=>{const v=L.v(X(e));if(X(e)>40&&X(e)<B.V.W-40&&Math.abs(v-ev(e.textContent,0))>.03)o.push('number '+e.textContent+' at '+v.toFixed(2))});
 return o}"""
SOL={(2,'sweet',0):X(4),(2,'sweet',1):m('− 3','÷ 2'),(2,'mild',0):m('+ 2','÷ 3'),(2,'mild',1):m('÷ 2','− 3'),(2,'med',0):m('− 8','÷ 3'),(2,'med',1):seq(('b','+ 3'),('b','÷ 2'),('b','− 3'),X(4)),(2,'spicy',0):m('− 2','× 4'),(2,'spicy',1):m('+ 1','÷ 4'),
(3,'sweet',0):X(4),(3,'sweet',1):m('÷ 3','− 1'),(3,'mild',0):m('Open the brackets','− 8','÷ 2'),(3,'mild',1):m('÷ 4','+ 2'),(3,'med',0):m('Open the brackets'),(3,'med',1):m('÷ 5','− 3'),(3,'spicy',0):m('÷ 2','− 1','÷ 3'),(3,'spicy',1):m('÷ 2','− 5'),
(4,'sweet',0):X(4),(4,'sweet',1):seq(('b','− x'),X(4)),(4,'mild',0):m('− 2x','− 1','÷ 2'),(4,'mild',1):m('− 3x','− 3','÷ 2'),(4,'med',0):m('− x','÷ 3'),(4,'med',1):m('− x','+ 4','÷ 2'),(4,'spicy',0):X(0),(4,'spicy',1):m('− x','− 10','÷ 2'),
(5,'sweet',0):m('− 3','÷ 2','− 1'),(5,'sweet',1):m('− x','+ 2','÷ 3'),(5,'mild',0):m('− 2x','+ 3','÷ 3'),(5,'mild',1):m('Open the brackets','− 2x','− 4'),(5,'med',0):m('− 1','× 3','÷ 2'),(5,'med',1):m('Open the brackets','− x','− 6','÷ 2'),
(5,'spicy',0):m('Open the brackets','− x','+ 3','÷ 2','Undo','Undo','Undo','+ 3','− x','÷ 2'),(5,'spicy',1):m('− 2x','+ 8','÷ 3')}
# the two ends on the page, the equation read from its own words, and whether the answer ever changes
CHECK="""(H)=>{const B=window[H];if(B.S.tab===1)return (@@)(H);const st=B.T().st,o=[],L=B.L,q=id=>document.querySelector(`[data-t="${id}"]`),N=t=>parseFloat(t.replace('≈ ','').replace('−','-')),px=c=>+document.querySelector('#gOver .'+c).getAttribute('d').match(/-?[\\d.]+/)[0],eL=L.v(px('eL')),eR=L.v(px('eR'));if(st.gf>0||['eq','l','r'].some(i=>q(i).textContent==='?'))return o;
 if(Math.abs(eL-N(q('l').textContent))>.12)o.push('left end '+eL.toFixed(2)+' said '+q('l').textContent);if(Math.abs(eR-N(q('r').textContent))>.12)o.push('right end '+eR.toFixed(2)+' said '+q('r').textContent);
 const rd=e=>{let t='';e.childNodes.forEach(n=>{t+=n.nodeType===1&&n.classList.contains('bfr')?`((${n.children[0].textContent})/(${n.children[1].textContent}))`:n.textContent});return t},E=rd(q('eq')).replace(/−/g,'-').replace(/(\\d|\\))(?=[x(])/g,'$1*').replace(/-x/g,'-1*x').split('='),f=(t,x)=>Function('x','return '+t)(x);if(Math.abs(f(E[0],st.x)-N(q('l').textContent))>.006)o.push('left of '+q('eq').textContent+' at '+st.x+' said '+q('l').textContent);if(Math.abs(f(E[1],st.x)-N(q('r').textContent))>.006)o.push('right of '+q('eq').textContent);
 if(Math.abs(f(E[0],st.sx)-f(E[1],st.sx))>1e-4)o.push('the answer changed: '+q('eq').textContent+' at '+st.sx);return o}"""
CHECK=CHECK.replace("@@",SLCHECK)
SOL.update({(1,'sweet',0):S(8),(1,'sweet',1):seq(S(8),('b','Step by x'),S(4)),(1,'mild',0):seq(S(12),('b','Step by x'),S(4)),(1,'mild',1):seq(S(10),('b','Step by 1'),S(4)),(1,'med',0):seq(S(5,'f'),S(15),('b','Step by x'),S(5)),(1,'med',1):seq(S(-4),('b','Step by x'),S(-1)),(1,'spicy',0):seq(S(4),('b','Step by x/3'),S(12)),(1,'spicy',1):S(0)})
