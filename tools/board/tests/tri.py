URL='interactive-tools/stage-4/measurement-space/area-of-a-triangle/'; HOOK='__HALF__'
B2=[('sw','c1',180),('sw','c2',-180)]
SOL={(1,'sweet',0):B2,(1,'sweet',1):[('to','top',5,4)]+B2,(1,'sweet',2):[('to','bse',6,0),('to','top',3,4)],
(1,'mild',0):[('to','top',0,5)],(1,'mild',1):[('t','A'),('to','bse',8,0),('to','top',3,3),('k',),('to','top',3,6),('to','bse',4,0),('k',)],
(1,'med',0):[('to','top',4.5,5)],(1,'med',1):[('to','bse',9,0)],(1,'spicy',0):[('to','top',2,5)],(1,'spicy',1):[('to','bse',7,0),('to','top',4,4)],
(2,'sweet',0):[('sw','cp',180)],(2,'sweet',1):[('by','p2',0,0),('sw','cp',-180)],
(2,'mild',0):[('to','top',0,4),('sw','cp',180)],(2,'mild',1):[('to','bse',5,0),('to','top',2,4)],
(2,'med',0):[('to','top',7,4),('sw','cp',180)],(2,'med',1):[('to','top',3,4),('by','p0',0,0),('sw','cp',180)],
(2,'spicy',0):[('sw','cp',180),('k',),('b','Round the left'),('sw','cp',180),('k',),('b','Round the base'),('sw','cp',-180),('k',)],
(2,'spicy',1):[('to','bse',6,0),('to','top',3,3),('sw','cp',180)],
(3,'sweet',0):[('by','top',-5,0),('by','top',9,0)],(3,'sweet',1):[('to','top',7,5)],
(3,'mild',0):[('to','top',4,5)],(3,'mild',1):[('to','top',10,5)],
(3,'med',0):[('to','bse',7,0)],(3,'med',1):[('by','ln',0,-3),('to','bse',8,0)],
(3,'spicy',0):[('to','top',1,3)],(3,'spicy',1):[('to','bse',1,0),('to','top',11,5)]}
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],sc=B.F.k,N=(a,b,e)=>Math.abs(a-b)<(e||.3),ar=d=>{const n=d.match(/-?[\\d.]+/g).map(Number);let s=0;for(let i=0;i<n.length;i+=2){const j=(i+2)%n.length;s+=n[i]*n[j+1]-n[j]*n[i+1]}return Math.abs(s)/2/sc/sc},t=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?parseFloat(e.textContent.replace('−','-')):NaN},g=[...document.querySelectorAll('#gUnder path')].map(e=>e.getAttribute('d')).filter(d=>/Z$/.test(d)&&(d.match(/L/g)||[]).length===2),T=g.length?ar(g[g.length-1]):NaN,A=t('A'),b=t('b'),h=t('h'),R=t('R');
 if(!isNaN(A)&&!N(T,A))o.push('area drawn '+T.toFixed(2)+' said '+A);if(!isNaN(A)&&!isNaN(b)&&!isNaN(h)&&!N(b*h/2,A,.01))o.push('sum');if(!isNaN(R)&&!isNaN(A)&&!N(R/2,A,.01))o.push('half');
 if(B.S.tab===1){const w=[...document.querySelectorAll('#gZones .hold')].reduce((s,e)=>s+ar(e.getAttribute('d')),0);if(!N(w,T))o.push('white '+w.toFixed(2)+' green '+T.toFixed(2))}
 if(B.S.tab===2){const e=document.querySelector('#gZones [data-k=cp]');if(!N(ar(e.getAttribute('d')),T))o.push('copy')}return o}"""
