from pk import *
URL='interactive-tools/stage-4/algebra/does-the-order-matter/'; HOOK='__DOB__'
SW=lambda h:drag(h,h.ev("B.things[0].id"),*h.ev("[B.G.xR,B.G.y]"))
H_=lambda id,d:sl(id,"(z=>[z.x,z.y-9*(%d)])(B.last().hands.find(z=>z.id==='%s'))"%(d,id))
c=lambda i,j:M('c%d'%i,"[B.G.X(%d),B.G.y]"%j); g=lambda d:sl('g',"[B.G.cx+%d,B.G.y]"%(90 if d else -90))
P=lambda p,q:sl('c',"[B.L.x0+%d*st.a*B.L.k+10,B.L.y0+%d*(st.two?st.a:st.b)*B.L.k+10]"%(p,q)); a_=lambda v:sl('a',"[B.L.x0+%d*B.L.k,B.L.y0-9]"%v); b_=lambda v:sl('b',"[B.L.x0-9,B.L.y0+%d*B.L.k]"%v)
def k(v):
    def f(h):
        for _ in range(6):
            d=v-h.ev('st.k')
            if not d: return
            sl('k',"(z=>[z.x+(%d)*Math.max(B.L.w,9),z.y])(B.last().hands.find(z=>z.id==='k'))"%d)(h)
    return f
x=lambda v:sl('x',"[B.L.X(%d),B.last().hands.find(z=>z.id==='x').y]"%v)
SOL={(1,'sweet',0):SW,(1,'sweet',1):seq(H_('ha',2),SW),(1,'mild',0):H_('ha',-5),(1,'mild',1):seq(SW,b('−'),SW,b('×'),SW,b('÷'),SW),(1,'med',0):seq(H_('ha',-2),H_('hb',1),H_('ha',1),H_('hb',1),H_('ha',1)),(1,'med',1):SW,(1,'spicy',0):seq(H_('hb',1),SW,H_('ha',-3),H_('hb',4),SW),(1,'spicy',1):SW,
(2,'sweet',0):c(1,2),(2,'sweet',1):c(1,2),(2,'mild',0):c(1,2),(2,'mild',1):g(0),(2,'med',0):g(1),(2,'med',1):c(1,2),(2,'spicy',0):g(1),(2,'spicy',1):c(1,2),
(3,'sweet',0):P(3,2),(3,'sweet',1):seq(P(3,4),P(4,3)),(3,'mild',0):seq(b('a and a')),(3,'mild',1):seq(a_(7),b_(5)),(3,'med',0):P(5,3),(3,'med',1):P(4,4),(3,'spicy',0):a_(5),(3,'spicy',1):seq(P(2,5),P(5,2)),
(4,'sweet',0):k(4),(4,'sweet',1):k(4),(4,'mild',0):k(5),(4,'mild',1):seq(k(9),k(6),k(3),k(2)),(4,'med',0):x(7),(4,'med',1):seq(k(3),b('How many fit?')),(4,'spicy',0):x(5),(4,'spicy',1):k(8)}
CHECK=r"""(H)=>{const B=window[H],st=B.T().st,o=[],tb=B.S.tab;if(B.S.drag||B.busy())return o;const E=i=>document.querySelector(`[data-t="${i}"]`),T=i=>{const e=E(i);return e?e.textContent.replace('≈ ','').replace(/−/g,'-'):''},ev=(t,v)=>Function('x','a','b','return '+t.replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/²/g,'**2').replace(/(\d|[xab)])(?=[xab(])/g,'$1*'))(...(v||[3.1,2.3,1.7])),ok=t=>t&&t!=='?'&&t!=='–';
 if(tb===1){[['e','v'],['f','w']].forEach(([p,q])=>{if(ok(T(p))&&ok(T(q))&&Math.abs(ev(T(p))-+T(q))>.006)o.push(T(p)+' said '+T(q))});const c=[...document.querySelectorAll('#gOver text')].filter(e=>Math.abs(+e.getAttribute('y')-B.G.y)<B.G.c*.35).sort((a,b)=>+a.getAttribute('x')-+b.getAttribute('x')).map(e=>e.textContent).join(' ').replace(/−/g,'-');if(ok(T('e'))&&c!==T('e'))o.push('cards '+c+' said '+T('e'));const A=document.querySelector('#gUnder .arr');if(A&&ok(T('v'))&&A.dataset.r*A.dataset.c!==+T('v'))o.push('array')}
 if(tb===2){const r=T('r'),e=T('e');if(ok(e)&&ok(r)&&Math.abs(ev(e)-ev(r))>.006)o.push(e+' = '+ev(e)+' said '+r);if(ok(T('p'))&&ok(e)&&Math.abs(ev(T('p'))-ev(e))>.02+Math.abs(ev(e))*.02)o.push('first '+T('p'))}
 if(tb===3){const n=document.querySelectorAll('#gUnder .tl').length,r=T('r');if(ok(r)){const m=r.match(/^\d*/)[0];if((m===''?1:+m)!==n)o.push('tiles '+n+' said '+r);if(ok(T('x'))&&ok(T('y'))&&Math.abs(ev(T('x'))*ev(T('y'))-ev(r))>1e-6)o.push(T('x')+' by '+T('y')+' said '+r)}}
 if(tb===4){const all=document.querySelectorAll('#gUnder .br').length,lo=document.querySelectorAll('#gUnder .lo').length;if(all!==st.N)o.push('bars '+all);if(!lo&&ok(T('r'))&&ok(T('k'))&&ok(T('n'))&&Math.abs(ev(T('n'))/ev(T('k'))-ev(T('r')))>1e-6)o.push(T('n')+' / '+T('k')+' said '+T('r'));const Y={};document.querySelectorAll('#gUnder .br').forEach(e=>{const y=e.getAttribute('y');Y[y]=(Y[y]||0)+1});const R=Object.values(Y);if(R.slice(0,-1).some(z=>z!==st.k))o.push('rows '+R)}return o}"""
