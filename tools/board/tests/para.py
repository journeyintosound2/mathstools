URL='interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/'; HOOK='__RECT__'
L=lambda s:('by','l',s['b'],0); R=lambda s:('by','r',-s['b'],0)
def cut(cb,top):           # the ends of the cut, as world x of the bottom and of the top, by where they are in the shape
    return [lambda s:('to','cb',s['x']+cb,0),lambda s:('to','ct',s['x']+top,s['h'])]
SOL={(1,'sweet',0):cut(3,3)+[L],(1,'sweet',1):cut(2,2)+[L,('b','Put it back')]+cut(3,3)+[L],
(1,'mild',0):cut(3,3)+[L,('b','Put it back'),R],(1,'mild',1):cut(2,4)+[L],
(1,'med',0):[lambda s:cut(5,3)+[L] if s['d']>0 else cut(1,3)+[L]],(1,'med',1):cut(3,3.5)+[R],
(1,'spicy',0):[lambda s:cut(3,5)+[L] if s['d']>0 else cut(.5,-2)+[L],('b','Cut it again'),lambda s:cut(3.5,3.5)+[L] if s['d']>0 else cut(.5,.5)+[L]],(1,'spicy',1):cut(1,4)+[L],
(2,'sweet',0):[('by','top',-4,0),('by','top',6,0)],(2,'sweet',1):[('by','top',-3,0)],(2,'sweet',2):[('by','bse',-2,0)],
(2,'mild',0):[('by','top',4,0)],(2,'mild',1):[('by','cor',0,3)],(2,'mild',2):[('t','A'),('k',),('to','bse',3,0),lambda s:('to','cor',3+s['d'],4),('k',),('to','bse',6,0),lambda s:('to','cor',6+s['d'],2),('k',)],
(2,'med',0):[('to','cor',6+3,4),('to','cor',6+4,3)],(2,'med',1):[('to','bse',4.5,0)],
(2,'spicy',0):[('to','bse',4,0),('to','cor',6,6)],(2,'spicy',1):[('to','bse',1.5,0),('to','cor',7.5,5.5)],
(3,'sweet',0):[('sw','c1',180),('sw','c2',-180),('sw','c3',180),('sw','c4',-180)],(3,'sweet',1):[('to','R',3,3),('to','T',0,4)],
(3,'mild',0):[('to','R',3,3)],(3,'mild',1):[lambda s:('to','R',s['p'],s['q']/2)],
(3,'med',0):[('to','X',0,2),('sw','c1',-180),('sw','c2',180),('sw','c3',180),('sw','c4',180)],(3,'med',1):[('t','A'),('t','X'),('to','R',6,3),('to','T',0,4),('k',),lambda s:('to','R',4,s['q']/2),('to','T',0,6),('k',)],
(3,'spicy',0):[('to','R',4,2),('to','T',0,6)],(3,'spicy',1):[('to','R',5,2),('to','T',0,5)]}
# the picture measured again from the page: the pieces' areas, and what the sentence says
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],sc=B.F.k,ar=d=>{const n=d.match(/-?[\\d.]+/g).map(Number);let s=0;for(let i=0;i<n.length;i+=2){const j=(i+2)%n.length;s+=n[i]*n[j+1]-n[j]*n[i+1]}return Math.abs(s)/2/sc/sc},z=Object.fromEntries([...document.querySelectorAll('#gZones .hold')].map(e=>[e.dataset.k,ar(e.getAttribute('d'))])),t=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?parseFloat(e.textContent.replace('−','-')):NaN},N=(a,b,e)=>Math.abs(a-b)<(e||.25);const A=t('A');
 if(!isNaN(A)){const all=B.S.tab===1?(z.all||z.l+z.r):B.S.tab===2?z.top:z.c1+z.c2+z.c3+z.c4;if(!N(all,A,.3))o.push('area drawn '+all.toFixed(2)+' said '+A);const b=t(B.S.tab===3?'p':'b'),h=t(B.S.tab===3?'q':'h');if(!isNaN(b)&&!isNaN(h)&&!N(b*h*(B.S.tab===3?.5:1),A,.01))o.push('sum '+b+'x'+h+' '+A)}
 if(B.S.tab===1&&st.jn){const k=Math.abs(st.d+st.ct-st.cb);if(!N(t('d')||0,k,.01)&&!isNaN(t('d')))o.push('lean')}
 if(B.S.met&&!document.getElementById('goalC').classList.contains('met'))o.push('met not shown');return o}"""
