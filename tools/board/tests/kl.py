URL='interactive-tools/stage-4/algebra/keep-it-level/'; HOOK='__KLB__'
def mv(h,id,to,dx=0,dy=0,n=1,on=None):        # pick a piece up by hand and let it go over a pan, or over the shelf; on: right on top of a piece
    for _ in range(n):
        g=h.grab(id)
        if not g: raise Exception('nothing to hold: '+id)
        G=h.ev("({px:B.G.px,yS:B.G.yS,hs:B.G.hs,W:B.G.W,H:B.G.H,yP:B.G.yP})")
        if on:
            e=h.p.evaluate("([H,i])=>{const e=document.querySelector(`#gZones [data-k='${i}']`).getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]}",[h.h,on])
        else:
            x=G['px'][to] if to!='S' else G['W']*.14; y=G['yP']*.35 if to!='S' else G['yS']+G['hs']*.5; b=h.p.evaluate("()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); e=[b[0]+(x+dx)*b[2]/G['W'],b[1]+(y+dy)*b[3]/G['H']]
        h.path(g,[(g[0]+(e[0]-g[0])*i/9,g[1]+(e[1]-g[1])*i/9) for i in range(1,10)]); h.p.wait_for_timeout(25)
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
M=lambda id,to,n=1,**k:(lambda h:mv(h,id,to,n=n,**k)); b=lambda t:('b',t)
on=lambda p,k,n=1:M('S.%s.0'%k,p,n); off=lambda p,k,n=1:M('%s.%s.0'%(p,k),'S',n)
both=lambda k,n=1:seq(*[z for _ in range(n) for z in (off('L',k),off('R',k))]); add=lambda k,n=1:seq(*[z for _ in range(n) for z in (on('L',k),on('R',k))])
pair=lambda p,n=1:seq(*[(lambda h:mv(h,'S.1.0',p,on='%s.m.0'%p)) for _ in range(n)])
pile=lambda n:seq(b('%d piles'%n),*[z for _ in range(n-1) for z in (M('L.p.0','S'),M('R.p.0','S'))])
SOL={(1,'sweet',0):on('R','1',8),(1,'sweet',1):both('1',3),(1,'mild',0):both('1'),(1,'mild',1):both('1'),(1,'med',0):M('L.1.0','R'),(1,'med',1):seq(off('L','b'),on('L','1',4)),(1,'spicy',0):add('1',2),(1,'spicy',1):seq(on('R','b'),on('R','1',8)),
(2,'sweet',0):seq(b('2 piles')),(2,'sweet',1):pile(2),(2,'mild',0):pile(3),(2,'mild',1):seq(b('2 piles'),both('1'),pile(2)),(2,'med',0):pile(2),(2,'med',1):seq(off('L','b'),off('R','1',5)),(2,'spicy',0):seq(pile(2),both('1'),pile(2)),(2,'spicy',1):seq(b('3 piles'),b('Keep one pile'),both('1')),
(3,'sweet',0):both('b'),(3,'sweet',1):seq(both('b',2),both('1')),(3,'mild',0):seq(both('b'),both('1',2),pile(2)),(3,'mild',1):seq(both('b'),pile(3)),(3,'med',0):seq(off('L','b'),off('R','1',5)),(3,'med',1):seq(both('b',2),both('1'),pile(2)),(3,'spicy',0):seq(both('b'),both('1',3),pile(3)),(3,'spicy',1):both('b'),
(4,'sweet',0):pair('L'),(4,'sweet',1):seq(pair('L',3),on('R','1',3)),(4,'mild',0):seq(add('1',2),b('Make zeros')),(4,'mild',1):seq(pair('L'),on('R','1')),(4,'med',0):seq(pair('L',5),pair('R',2),on('R','1',3)),(4,'med',1):seq(add('m',2),b('Make zeros')),(4,'spicy',0):seq(add('m',5),b('Make zeros')),(4,'spicy',1):seq(off('L','1'),on('R','m'))}
# count what is drawn on each pan, weigh it again, and compare with the sentence, the tilt and every line of the working
CHECK=r"""(H)=>{const B=window[H],st=B.T().st,o=[];if(!st.L||B.S.drag||B.busy())return o;const G=B.G,T=i=>{const e=document.querySelector(`[data-t="${i}"]`);return e?e.textContent:''},w=st.w,V=t=>{t=t.replace(/−/g,'-').replace(/(\d)\s*([xn(])/g,'$1*$2').replace(/\s/g,'');return Function('x','n','return '+t)(w,w)},S={L:0,R:0},X=e=>+e.getAttribute('x'),Y=e=>+e.getAttribute('y');
 document.querySelectorAll('#gOver text').forEach(e=>{const t=e.textContent;if(Y(e)>G.yS||/^[=<>]?$/.test(t)||Math.abs(X(e)-G.cx)<14&&Y(e)>G.yP)return;const k=X(e)<G.cx?'L':'R';if(Y(e)>G.yP+(k==='L'?1:-1)*st.tilt*G.dy+4)return;const f=e.previousElementSibling,bag=f&&f.tagName==='path';S[k]+=bag?w:t==='1'?1:t==='−1'?-1:NaN});
 if(T('l')==='?'||T('r')==='?')return o;const l=T('l'),r=T('r'),s=(document.querySelector('.sgn')||{}).textContent;['L','R'].forEach(k=>{if(Math.abs(S[k]-V(k==='L'?l:r))>1e-9)o.push(k+' pan drawn '+S[k]+' said '+(k==='L'?l:r)+' at '+w)});
 if(s){const d=Math.sign(S.L-S.R),z={'=':0,'>':1,'<':-1}[s];if(d!==z)o.push('sign '+s+' for '+S.L+' and '+S.R);if(Math.sign(Math.round(st.tilt*50))!==d)o.push('tilt '+st.tilt.toFixed(2)+' for '+S.L+' and '+S.R)}
 if(T('w')!=='?'&&document.querySelector('.sgn')&&V(T('w'))!==w)o.push('bag '+T('w'));
 document.querySelectorAll('#keepT tr td:first-child').forEach(e=>{const t=e.textContent;if(/=/.test(t)){const p=t.split('=');if(Math.abs(V(p[0])-V(p[1]))>1e-9)o.push('working not true: '+t+' at '+w)}});return o}"""
