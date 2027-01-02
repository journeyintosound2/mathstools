import math
URL='interactive-tools/stage-4/measurement-space/angles-parallel-lines/'; HOOK='__PARL__'
R=math.pi/180
def TR(v):                         # tip the crossing line to v degrees
    def f(h):
        y=h.ev("B.F.y(B.last().hands.find(h=>h.id==='tr').y)"); h.to('tr',y/math.tan(v*R),y)
    return f
def TB(v):                         # tilt the lower line by v degrees
    def f(h):
        s=h.st(); x=h.ev("B.F.x(B.last().hands.find(h=>h.id==='tb').x)"); b=-2.1/math.tan(s['tr']*R); h.to('tb',x,-2.1+(x-b)*math.tan(v*R))
    return f
def down(h): s=h.st(); h.by('pc',-4.2/math.tan(s['tr']*R),-4.2)
def K(i): return lambda h:h.by('k%d'%i,0,0)
TU=lambda h:h.sw('pc',180)
def P(k): return lambda h:h.by(k,0,0)
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
SOL={(1,'sweet',0):seq(down),(1,'sweet',1):seq(TB(10),down),(1,'mild',0):seq(K(1),down),(1,'mild',1):seq(TR(110),down),(1,'med',0):seq(TB(0)),(1,'med',1):seq(TR(84),TB(7)),(1,'spicy',0):seq(down,TB(15)),(1,'spicy',1):seq(K(1),down),
(2,'sweet',0):seq(TU),(2,'sweet',1):seq(K(2),TU),(2,'mild',0):seq(TR(50),TU),(2,'mild',1):seq(TB(-10),TU),(2,'med',0):seq(TB(0)),(2,'med',1):seq(K(0),TU),(2,'spicy',0):seq(TR(73),TB(-7)),(2,'spicy',1):seq(TR(90)),
(3,'sweet',0):seq(down),(3,'sweet',1):seq(TR(70)),(3,'mild',0):seq(TR(90)),(3,'mild',1):seq(TR(60)),(3,'med',0):seq(TB(10)),(3,'med',1):seq(TR(53)),(3,'spicy',0):seq(TR(71)),(3,'spicy',1):seq(TB(-12)),
(4,'sweet',0):seq(*[P(k) for k in ('A1','A2','A3','B0','B1','B2','B3')]),(4,'sweet',1):seq(TR(90)),(4,'mild',0):seq(TB(10)),(4,'mild',1):seq(TR(60)),(4,'med',0):seq(TR(68)),(4,'med',1):seq(P('A0'),P('B0')),(4,'spicy',0):seq(TR(45)),(4,'spicy',1):seq(TR(90),TB(12))}
# the angles measured again from the lines on the page
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],L=[...document.querySelectorAll('#gUnder path')].filter(e=>/^M\\S+ \\S+L\\S+ \\S+$/.test(e.getAttribute('d'))).map(e=>e.getAttribute('d').match(/-?[\\d.]+/g).map(Number)),A=L.map(q=>Math.atan2(q[1]-q[3],q[2]-q[0])*180/Math.PI);const tr=((A[0]%180)+180)%180,a=((A[1]+90)%180+180)%180-90,b=((A[2]+90)%180+180)%180-90,z=(w,i)=>{const t=w==='A'?a:b;return i%2===0?tr-t:180-tr+t},N=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?parseFloat(e.textContent):NaN};
 if(B.S.tab<4){const other=B.S.tab===1?st.i:B.S.tab===2?(st.i+2)%4:3-st.i;if(!isNaN(N('a'))&&Math.abs(N('a')-z('A',st.i))>.7)o.push('blue '+z('A',st.i).toFixed(1)+' said '+N('a'));if(!isNaN(N('b'))&&Math.abs(N('b')-z('B',other))>.7)o.push('orange '+z('B',other).toFixed(1)+' said '+N('b'))}
 else document.querySelectorAll('#gOver text').forEach(e=>{const v=parseFloat(e.textContent);if(![0,1,2,3].some(i=>Math.abs(z('A',i)-v)<.7||Math.abs(z('B',i)-v)<.7))o.push('no angle of '+v)});return o}"""
