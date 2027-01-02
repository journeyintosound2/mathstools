from pk import *
URL='interactive-tools/stage-4/algebra/groups-of-what/'; HOOK='__GOB__'
HH=lambda id,dx,dy:sl(id,"(z=>[z.x+(%s),z.y+(%s)])(B.last().hands.find(z=>z.id==='%s'))"%(dx,dy,id))
PULL=HH('p','B.L.gk*1.5','0'); r=lambda d:HH('r','0','%d*B.L.h'%d); c=lambda d:HH('c','%d*B.L.k'%d,'0'); xx=lambda d:HH('x','%d*B.L.k'%d,'0')
def sortall(only=None):
    def f(h):
        for z in h.ev('st.Q.map(z=>({i:z.i,k:z.k,b:z.b}))'):
            if z['b'] or (only and z['k']!=only): continue
            drag(h,'q%d'%z['i'],*h.ev("[B.G.W*%s,B.G.yB+50]"%('.25' if z['k']=='x' else '.78')))
    return f
push=M('B',"[B.G.xA+5,B.things[1].y]"); tap=lambda q:(lambda h:(lambda g:h.path(g,[g]))(h.grab(q))); X=lambda v:sl('sx',"[B.G.pn+%d*B.G.kx,B.G.yL]"%v)
SOL={(1,'sweet',0):PULL,(1,'sweet',1):r(1),(1,'mild',0):seq(r(2),c(-2),t('o')),(1,'mild',1):seq(c(5),r(1),c(-2)),(1,'med',0):c(-4),(1,'med',1):seq(r(2),c(2)),(1,'spicy',0):seq(PULL,xx(1),xx(2)),(1,'spicy',1):seq(r(1),xx(2)),
(2,'sweet',0):sortall(),(2,'sweet',1):sortall(),(2,'mild',0):sortall('x'),(2,'mild',1):sortall(),(2,'med',0):sortall(),(2,'med',1):M('q1',"[B.G.W*.25,B.G.yB+50]"),(2,'spicy',0):sortall(),(2,'spicy',1):sortall(),
(3,'sweet',0):push,(3,'sweet',1):push,(3,'mild',0):seq(tap('B'),push),(3,'mild',1):M('B',"[B.things[1].x+90,B.things[1].y]"),(3,'med',0):seq(tap('B'),push),(3,'med',1):seq(X(5),push),(3,'spicy',0):seq(push,tap('B'),push),(3,'spicy',1):seq(tap('B'),push)}
CHECK=r"""(H)=>{const B=window[H],st=B.T().st,o=[],tb=B.S.tab;if(B.S.drag||B.busy())return o;const T=i=>{const e=document.querySelector(`[data-t="${i}"]`);return e?e.textContent.replace(/−/g,'-'):''},ev=(t,x)=>Function('x','return '+t.replace(/−/g,'-').replace(/²/g,'**2').replace(/(\d|[x)])(?=[x(])/g,'$1*'))(x),ok=t=>t&&t!=='?'&&t!=='–',near=(a,b)=>Math.abs(a-b)<1e-6;
 if(tb===1){const n=document.querySelectorAll('#gUnder .rx').length,m=document.querySelectorAll('#gOver .rn').length,rx=document.querySelector('#gUnder .rx'),rn=document.querySelector('#gOver .rn'),x=rx?(+rx.getAttribute('width'))/B.L.k:0,w=rn?(+rn.getAttribute('width'))/B.L.k*(st.c<0?-1:1):0;if(Math.abs(x-st.x)>.06)o.push('x drawn '+x);const v=n*x+m*w;[['b'],['o']].forEach(([i])=>{if(ok(T(i))&&Math.abs(ev(T(i),st.x)-v)>.4)o.push(T(i)+' = '+ev(T(i),st.x)+' drawn '+v)});if(ok(T('b'))&&ok(T('o'))&&!near(ev(T('b'),2.7),ev(T('o'),2.7)))o.push(T('b')+' is not '+T('o'));if(ok(T('v'))&&!near(+T('v'),ev(T('b')==='?'?T('o')==='?'?T('v'):T('o'):T('b'),st.x)))o.push('value '+T('v'))}
 if(tb===2){const P=st.Q,s=P.filter(z=>z.b),e=x=>s.reduce((a,z)=>a+(z.k==='x'?x:z.v),0),al=x=>P.reduce((a,z)=>a+(z.k==='x'?x:z.v),0);if(ok(T('e'))&&!near(ev(T('e'),3.3),al(3.3)))o.push('pieces do not make '+T('e'));if(ok(T('r'))&&!near(ev(T('r'),3.3),e(3.3)))o.push('sorted '+T('r'));const lab=[...document.querySelectorAll('#gOver text')].map(e=>e.textContent).filter(t=>t==='x').length;if(lab!==P.filter(z=>z.k==='x').length+(P.filter(z=>z.k==='x'&&z.b).length===1&&document.querySelector('[data-t="r"]').textContent!=='?'?1:0))o.push('x pieces '+lab)}
 if(tb===3){if(ok(T('a'))&&ok(T('j'))&&!near(ev(T('a'),3.3),ev(T('j'),3.3)))o.push(T('a')+' is not '+T('j'));const a=document.querySelector('#gOver .RA'),b=document.querySelector('#gOver .RB'),g=e=>(+e.getAttribute('width'))*(+e.getAttribute('height'))/B.G.k**2;if(a&&b&&ok(T('a'))&&Math.abs(g(a)+g(b)-ev(T('a'),st.x))>1.2)o.push('area '+(g(a)+g(b))+' for '+T('a')+' at '+st.x);if(st.jn&&a&&b&&Math.abs(+a.getAttribute('x')+ +a.getAttribute('width')- +b.getAttribute('x'))>1.5)o.push('a gap')}return o}"""
