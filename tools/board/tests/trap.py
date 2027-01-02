URL='interactive-tools/stage-4/measurement-space/area-of-a-trapezium/'; HOOK='__WIDE__'
C2=[('sw','c1',-180),('sw','c2',180)]
lev=lambda y:(lambda s:('by','lev',0,y-s['lv']*s['h']))
SOL={(1,'sweet',0):[lev(0),lev(5),lev(2.5)],(1,'sweet',1):C2,(1,'mild',0):[('to','tr',7,4)],(1,'mild',1):[('to','tr',8,5),('to','bse',6,0)],
(1,'med',0):[('by','top',4,0)],(1,'med',1):[('to','tr',8,4)],(1,'spicy',0):[('to','tr',3,6)],(1,'spicy',1):[('to','tr',5,5)],
(2,'sweet',0):[('sw','cp',180)],(2,'sweet',1):[('to','tr',7,5)],(2,'mild',0):[('by','top',-2,0),('sw','cp',-180)],(2,'mild',1):[('to','tr',7,4)],
(2,'med',0):[('by','ps',0,0),('sw','cp',180)],(2,'med',1):[('to','tr',6,5)],(2,'spicy',0):[('to','bse',8,0)],(2,'spicy',1):[('to','tr',3,5),('sw','cp',180)],
(3,'sweet',0):[('sw','hf',-180)],(3,'sweet',1):[('to','tr',6,6)],(3,'mild',0):[('by','top',-2,0),('sw','hf',180)],(3,'mild',1):[('to','tr',7,6)],
(3,'med',0):[('by','top',3,0),('sw','hf',180)],(3,'med',1):[('to','bse',8,0)],(3,'spicy',0):[('to','tl',0,6),('to','tr',1,6),('to','bse',2,0),('sw','hf',180)],(3,'spicy',1):[('to','tr',2,6),('sw','hf',-180)],
(4,'sweet',0):[('to','tr',7,5)],(4,'sweet',1):[('to','tr',5,4)],(4,'mild',0):[('to','tr',7,4)],(4,'mild',1):[('to','tr',7,5)],
(4,'med',0):[('to','tr',7,5)],(4,'med',1):[('to','tl',0,5)],(4,'spicy',0):[('to','tr',2,5)],(4,'spicy',1):[('to','tr',7,5)]}
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],sc=B.F.k,N=(a,b,e)=>Math.abs(a-b)<(e||.35),ar=d=>{const n=d.match(/-?[\\d.]+/g).map(Number);let s=0;for(let i=0;i<n.length;i+=2){const j=(i+2)%n.length;s+=n[i]*n[j+1]-n[j]*n[i+1]}return Math.abs(s)/2/sc/sc},t=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?parseFloat(e.textContent.replace('−','-')):NaN},A=t('A'),z=Object.fromEntries([...document.querySelectorAll('#gZones .hold')].map(e=>[e.dataset.k,ar(e.getAttribute('d'))])),fills=[...document.querySelectorAll('#gUnder path')].filter(e=>/rgba/.test(e.getAttribute('fill')||'')).map(e=>ar(e.getAttribute('d')));
 const a=t('a'),b=t('b'),h=t('h'),T=B.S.tab,all=T===1?fills[0]+(z.c1||0)+(z.c2||0):T===2?fills[0]:T===3?fills[0]+z.hf:null;if(!isNaN(A)&&all!=null&&!N(all,A))o.push('area drawn '+all.toFixed(2)+' said '+A);if(!isNaN(A)&&!isNaN(a)&&!isNaN(b)&&!isNaN(h)&&!N((a+b)*h/2,A,.011))o.push('sum');
 if(T===2&&!N(z.cp,fills[0]))o.push('copy');if(T===1&&!isNaN(t('m'))&&!N(t('m'),(st.a+st.b)/2,.01))o.push('middle');return o}"""
