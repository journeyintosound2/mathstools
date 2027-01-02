from pk import *
URL='interactive-tools/stage-4/algebra/what-goes-into-every-term/'; HOOK='__WGB__'
def to(v,k):
    def f(h):
        i=h.ev("st.Q.findIndex(z=>z.v==='%s'&&z.s!==%d)"%(v,k))
        drag(h,'q%d'%i,*h.ev("[B.G.x[%d]+B.G.bw/2,B.G.y+B.G.bh/2]"%k))
    return f
def rw(r): return sl('r',"(z=>[z.x,z.y+(%d-st.r)*B.L.h])(B.last().hands[0])"%r)
def out(v):
    def f(h):
        i,j=h.ev("(()=>{for(let i=0;i<st.T.length;i++){const j=st.T[i].q.findIndex(z=>!z.o&&z.v==='%s');if(j>=0)return [i,j]}})()"%v)
        drag(h,'t%d_%d'%(i,j),*h.ev("[B.G.FB.x+B.G.FB.w/2,B.G.FB.y+B.G.FB.h/2]"))
    return f
S=b('Swap the trays')
SOL={(1,'sweet',0):to('2',0),(1,'sweet',1):seq(to('3',1),to('2',1),to('x',0)),(1,'mild',0):seq(to('2',0),to('3',0)),(1,'mild',1):seq(to('2',0),to('5',0),to('2',1),to('2',1)),(1,'med',0):seq(to('2',1),to('3',0),to('a',0)),(1,'med',1):seq(to('x',0),to('2',0)),(1,'spicy',0):seq(to('2',0),to('3',0),to('x',0)),(1,'spicy',1):seq(to('2',0),to('2',0),to('2',1),to('3',0),to('2',0),to('3',1),to('3',0),to('2',1),to('2',1)),
(2,'sweet',0):rw(3),(2,'sweet',1):rw(5),(2,'mild',0):seq(rw(4),rw(6)),(2,'mild',1):seq(rw(2),rw(4)),(2,'med',0):rw(5),(2,'med',1):rw(4),(2,'spicy',0):seq(rw(4),rw(6)),(2,'spicy',1):seq(rw(3),rw(5),rw(7),rw(8)),
(3,'sweet',0):out('3'),(3,'sweet',1):out('x'),(3,'mild',0):seq(out('3'),out('2')),(3,'mild',1):seq(out('2'),out('5')),(3,'med',0):seq(out('x'),out('3')),(3,'med',1):out('7'),(3,'spicy',0):out('3'),(3,'spicy',1):seq(out('y'),out('2'),out('x'))}
CHECK=r"""(H)=>{const B=window[H],st=B.T().st,o=[],tb=B.S.tab;if(B.S.drag||B.busy())return o;const T=i=>{const e=document.querySelector(`[data-t="${i}"]`);return e?e.textContent.replace(/−/g,'-'):''},ev=(t,v)=>Function('x','a','b','y','return '+String(t).replace(/−/g,'-').replace(/²/g,'**2').replace(/³/g,'**3').replace(/(\d|[xaby)])(?=[xaby(])/g,'$1*'))(...(v||[3.1,2.3,1.7,4.9])),ok=t=>t&&t!=='?'&&t!=='–',near=(a,b)=>Math.abs(a-b)<1e-6;
 if(tb===1){const n=document.querySelectorAll('#gUnder .tl').length,e=T('e');if(ok(e)){if(+(e.match(/^\d*/)[0]||1)!==n)o.push('tiles '+n+' for '+e);if(ok(T('a'))&&ok(T('b'))&&!near(ev(T('a'))*ev(T('b')),ev(e)))o.push(T('a')+' by '+T('b')+' is not '+e);const p=[...document.querySelectorAll('#gOver text')];if(!near(st.Q.reduce((a,z)=>a*ev(z.v),1),ev(e)))o.push('tiles do not make '+e)}}
 if(tb===2){const c=(k,w)=>document.querySelectorAll(`#gUnder .${w}.k${k}`).length;st.T.forEach(t=>{const k=t[1]||'n',i=c(k,'in'),l=c(k,'lo');if(i+l!==t[0])o.push('pieces '+(i+l)+' for '+t);if(i%st.r)o.push('uneven');if(l>=st.r)o.push('left over '+l)});const v=w=>st.T.reduce((a,t)=>a+c(t[1]||'n',w)*(t[1]?ev(t[1]):1)*(t[2]||1),0);if(ok(T('f'))&&!near(ev(T('f')),v('in')))o.push('said '+T('f'));if(ok(T('e'))&&!near(ev(T('e')),v('in')+v('lo')))o.push('whole '+T('e'));if(ok(T('o'))&&!near(ev(T('o')),v('lo')))o.push('over '+T('o'))}
 if(tb===3){if(ok(T('e'))&&ok(T('f'))&&!near(ev(T('e')),ev(T('f'))))o.push(T('f')+' is not '+T('e'));const fr=st.F.reduce((a,v)=>a*ev(v),1),s=st.T.reduce((a,t)=>a+t.g*t.q.filter(z=>!z.o).reduce((p,z)=>p*ev(z.v),1),0);if(ok(T('e'))&&!near(fr*s,ev(T('e'))))o.push('tiles')}return o}"""
