URL='interactive-tools/stage-4/number/fraction-to-percentage/'; HOOK='__OUT__'
def pt(n,d): return lambda h:h.to('pt',n/d,h.ev('B.L.y+B.L.h/2'))
def cu(d): return lambda h:(lambda g:h.path(g,[(g[0]+(h.w2p(1/d,0)[0]-g[0])*i/8,g[1]) for i in range(1,9)]))(h.grab('cu'))
def pn(q): return lambda h:h.to('q',(q//10 if q%10 else max(0,q//10-1))+.5,(q%10 or 10))
def pc(v): 
    k=[50,25,20,12.5,10,5,1].index(v)
    return lambda h:h.to('k%d'%k,40,h.ev('B.L.y+B.L.h/2'))
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
K=('k',); b=lambda d:('b',f'{d} parts'); g=lambda n:('b',f'In {n}s')
SOL={(1,'sweet',0):seq(cu(4),pt(3,4)),(1,'sweet',1):seq(b(10)),(1,'mild',0):seq(pt(2,4),K,b(10),pt(5,10),K,b(2),pt(1,2),K),(1,'mild',1):seq(b(5),pt(3,5),K,b(8),pt(5,8),K),
(1,'med',0):seq(cu(25)),(1,'med',2):seq(b(8),pt(3,8)),(1,'med',1):seq(('b','Past 1'),pt(7,5)),(1,'spicy',0):seq(cu(11),pt(10,11)),(1,'spicy',1):seq(cu(8)),
(2,'sweet',0):seq(pn(25),g(25)),(2,'sweet',1):seq(pn(70)),(2,'mild',0):seq(pn(60),g(20)),(2,'mild',1):seq(pn(80),g(20)),(2,'med',0):seq(pn(35),g(5)),(2,'med',1):seq(pn(24)),(2,'spicy',0):seq(pn(37)),(2,'spicy',1):seq(pn(12.5)),
(3,'sweet',0):seq(pc(50),pc(25)),(3,'sweet',1):seq(pc(50),pc(10)),(3,'mild',0):seq(pc(25),pc(10),('b','Clear the line'),pc(20),pc(10),pc(5)),(3,'mild',1):seq(pc(25),pc(10),pc(5)),
(3,'med',0):seq(pc(50),pc(10),pc(5)),(3,'med',1):seq(pc(25),pc(12.5)),(3,'spicy',0):seq(pc(50),pc(20),pc(20),pc(10)),(3,'spicy',1):seq(pc(50),pc(25),pc(12.5))}
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],N=(a,b,e)=>Math.abs(a-b)<(e||.06),t=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?parseFloat(e.textContent.replace('≈','').replace('−','-')):NaN};
 if(B.S.tab===1){const r=[...document.querySelectorAll('#gUnder rect')],w=+r[0].getAttribute('width'),a=+r[1].getAttribute('width'),p=t('p'),q=t('o');if(!isNaN(p)&&!N(a/w*100*st.mx,p,.3))o.push('painted '+(a/w*100*st.mx).toFixed(2)+' said '+p);const ln=document.querySelectorAll('#gUnder path');if(!isNaN(q)&&!N(q,100/st.d,.06))o.push('one part')}
 if(B.S.tab===2){const r=[...document.querySelectorAll('#gUnder rect')].filter(e=>e.getAttribute('fill')==='#fed7aa').reduce((s,e)=>s+e.getAttribute('width')*e.getAttribute('height'),0),S=+document.querySelector('#gUnder rect').getAttribute('width'),q=t('q');if(!isNaN(q)&&!N(r/S/S*100,q,.4))o.push('squares '+(r/S/S*100).toFixed(2)+' said '+q);const f=document.querySelector('[data-t=f] .bfr');if(f){const [n,d]=[...f.children].map(e=>+e.textContent);if(!N(n/d*100,st.q,.001))o.push('fraction '+n+'/'+d)}}
 if(B.S.tab===3){const z=[...document.querySelectorAll('#gZones .hold')].filter(e=>/^p/.test(e.dataset.k)).reduce((s,e)=>s+e.getBBox().width,0),w=+document.querySelector('#gUnder rect').getAttribute('width'),p=t('t');if(!isNaN(p)&&!N(z/w*100,p,.3))o.push('pieces '+(z/w*100).toFixed(1)+' said '+p)}return o}"""
