URL='interactive-tools/stage-4/algebra/number-groups/'; HOOK='__GROUPS__'
def size(id,v,x='p'): return lambda h:h.to(id,h.ev('B.L.%s+B.L.u*%s+16'%(x,v)),h.ev("B.last().hands.find(h=>h.id==='%s').y"%id))
def num(id,n,x='p'): return lambda h:h.to(id,h.ev('B.L.%s+14'%x),h.ev('B.L.y+B.L.h*%s+17'%n))
def push(h): h.by('B',h.ev('B.L.p-B.at.Xb'),h.ev('B.at.ye-B.at.Yb'))
def take(h): h.by('N',h.ev('B.L.p-B.at.Xn'),0)
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
b=lambda t:('b',t); Z=lambda v:size('sz',v)
SOL={(1,'sweet',0):seq(push),(1,'sweet',1):seq(num('na',4),Z(4),push),(1,'mild',0):seq(push,Z(9)),(1,'mild',1):seq(num('na',3),Z(6)),(1,'med',0):seq(push,Z(9)),(1,'med',1):seq(num('na',5),num('nb',1,'xB'),push),(1,'spicy',0):seq(Z(6)),(1,'spicy',1):seq(num('na',6),num('nb',3,'xB'),push),
(2,'sweet',0):seq(Z(5)),(2,'sweet',1):seq(Z(4),num('na',5)),(2,'mild',0):seq(b('Blue ÷ 2')),(2,'mild',1):seq(num('na',5),size('st',5,'xB'),Z(6),num('nb',2,'xB')),(2,'med',0):seq(b('Blue ÷ 2'),b('Orange ÷ 3')),(2,'med',1):seq(size('st',6,'xB')),(2,'spicy',0):seq(b('Blue ÷ 2'),b('Orange ÷ 3')),(2,'spicy',1):seq(num('na',5),num('nb',5,'xB'),Z(6),size('st',8,'xB')),
(3,'sweet',0):seq(take),(3,'sweet',1):seq(num('nq',3,'xB'),take),(3,'mild',0):seq(num('nq',5,'xB'),take),(3,'mild',1):seq(num('nq',6,'xB'),take),(3,'med',0):seq(take),(3,'med',1):seq(take,Z(7)),(3,'spicy',0):seq(num('np',2),num('nq',3,'xB'),take),(3,'spicy',1):seq(num('np',2),num('nq',5,'xB'),Z(8),take)}
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],R=[...document.querySelectorAll('#board rect')],n=c=>R.filter(e=>e.getAttribute('fill')===c),t=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?e.textContent.replace('−','-'):''},num=s=>s==='?'||s==='–'?NaN:s==='x'?1:s==='-x'?-1:parseFloat(s),A=n('#bfdbfe').length,O=n('#fed7aa').length,N=n('#fecaca').length;
 if(B.S.tab<3){const g=num(t('g'));if(!isNaN(num(t('a')))&&num(t('a'))!==A)o.push('blue '+A+' said '+t('a'));if(!isNaN(num(t('b')))&&num(t('b'))!==O)o.push('orange '+O+' said '+t('b'));if(!isNaN(g)&&g!==A+O)o.push('sum '+g);const w=new Set(R.filter(e=>['#bfdbfe','#fed7aa'].includes(e.getAttribute('fill'))).map(e=>Math.round(+e.getAttribute('width')/B.L.u*10)/10));if(B.S.tab===1&&w.size!==1)o.push('sizes differ');if(B.S.tab===2&&!isNaN(g)&&w.size!==1)o.push('joined but sizes differ')}
 else if(st.on&&!st.nx&&!st.ny){const g=num(t('g'));if(!isNaN(g)&&g!==A-N)o.push('left '+(A-N)+' said '+g)}return o}"""
