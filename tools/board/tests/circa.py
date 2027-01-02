URL='interactive-tools/stage-4/measurement-space/area-of-a-circle/'; HOOK='__STRAIGHT__'
def path(id,a,b,tab):             # follow the handle along its own path, from a to b of the way
    def f(h):
        g=h.grab(id)
        P=h.p.evaluate("""([H,id,a,b])=>{const B=window[H],st=B.T().st,o=[],v=st.p,r=document.getElementById('board').getBoundingClientRect();for(let i=0;i<=14;i++){st.p=a+(b-a)*i/14;const d=B.T().draw(st,B.V,B).hands.find(h=>h.id===id);if(d)o.push([r.left+d.x,r.top+d.y])}st.p=v;B.render();return o}""",[h.h,id,a,b])
        L=[]
        for q in P: L.append((q[0],q[1]))
        h.path(g,L)
    return f
def seq(*a):
    def f(h):
        for o in a:
            if callable(o) and getattr(o,'__name__','')=='f': o(h)
            else: h.do([o])
        return []
    return f
OP=path('op',0,1,1); PU=path('pu',1,2,1); R=lambda r:('to','rd',r,0); Q=lambda r:('to','rd',-r,0); MK=lambda d:lambda s:('by','mk',0,-(d-s['mk']*s['r'])); FI=lambda q:lambda s:('by','fi',(q-s['q'])*s['r'],0)
SOL={(1,'sweet',0):seq(OP,PU),(1,'sweet',1):[('b','32')],(1,'mild',0):seq(OP,PU,('b','Show the edge')),(1,'mild',1):seq(('b','Close it'),Q(4),OP,PU),
(1,'med',0):seq(('b','4'),OP,PU),(1,'med',1):[Q(3)],(1,'spicy',0):seq(('b','Close it'),Q(4),OP,PU),(1,'spicy',1):seq(('b','Close it'),Q(4.5),('t','A')),
(2,'sweet',0):seq(OP),(2,'sweet',1):[('b','20')],(2,'mild',0):[MK(2)],(2,'mild',1):seq(OP,('t','A')),(2,'med',0):seq(('b','5'),OP),(2,'med',1):[R(4)],(2,'spicy',0):seq(R(4),OP),(2,'spicy',1):[MK(2.5)],
(3,'sweet',0):[FI(3.14)],(3,'sweet',1):[FI(4.1)],(3,'mild',0):[R(5)],(3,'mild',1):[R(4)],(3,'med',0):[FI(1.57)],(3,'med',1):[R(3),FI(3.14)],(3,'spicy',0):[FI(3)],(3,'spicy',1):[R(4.5),FI(3.14)]}
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],N=(a,b,e)=>Math.abs(a-b)<(e||.06),t=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?parseFloat(e.textContent.replace('≈','').replace('−','-')):NaN},F=B.F,sc=F.k,P=[...document.querySelectorAll('#gUnder path')],r=t('r'),A=t('A');
 if(B.S.tab===1){/* the slices' paper: each is a sector, so count them and take one */const S=P.filter(e=>/A/.test(e.getAttribute('d'))&&/Z$/.test(e.getAttribute('d')));if(S.length!==st.n)o.push('slices '+S.length);const L=S[0].getAttribute('d').match(/-?[\\d.]+/g).map(Number),R=Math.hypot(L[2]-L[0],L[3]-L[1])/sc,c=Math.hypot(L[9]-L[2],L[10]-L[3])/sc,th=2*Math.asin(Math.min(1,c/2/R)),all=st.n*R*R*th/2;if(!isNaN(A)&&!N(all,A,A*.03+.3))o.push('area '+all.toFixed(1)+' said '+A);if(!isNaN(r)&&!N(R,r,.06))o.push('radius')}
 if(B.S.tab===2&&!isNaN(A)){let all=0;P.filter(e=>e.getAttribute('fill')==='none'&&+e.getAttribute('stroke-width')>0&&/^M[^Z]*L/.test(e.getAttribute('d'))&&['#c4b5fd','#ddd6fe'].includes(e.getAttribute('stroke'))).forEach(e=>{all+=e.getTotalLength()*(st.r*sc/st.n)});all/=sc*sc;if(!N(all,A,A*.03+.3))o.push('rings '+all.toFixed(1)+' said '+A)}
 if(B.S.tab===3){const s=t('s');if(!isNaN(s)&&!isNaN(r)&&!N(s,r*r,.011))o.push('square')}return o}"""
