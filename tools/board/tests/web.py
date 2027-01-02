URL='interactive-tools/stage-4/algebra/whats-the-equation/'; HOOK='__WEB__'
def pt(h,x,y): return h.w2p(x,y)
def drag(h,id,x,y):
    g=h.grab(id)
    if not g: raise Exception('nothing to hold: '+id)
    e=h.w2p(x,y); h.path(g,[(g[0]+(e[0]-g[0])*i/9,g[1]+(e[1]-g[1])*i/9) for i in range(1,10)])
def P(row,toks):                       # drag pieces up from the shelf, each to the end of a row
    def f(h):
        for k in toks: G=h.ev("({W:B.G.W,y1:B.G.y1,y2:B.G.y2,h:B.G.h})"); drag(h,'S.'+k,G['W']-14,(G['y1'] if row=='T' else G['y2'])+G['h']*.5)
    return f
def off(id): return lambda h:drag(h,id,h.ev('B.G.W')*.5,h.ev('B.G.yS+B.G.hs*.6'))
def X(v):
    def f(h):
        g=h.grab('x'); G=h.ev("({k:B.G.k,x:st.x,hx:B.last().hands.find(z=>z.id==='x').x,i:[...(st.T.includes('x')?st.T:st.U)].indexOf('x')})"); b=h.w2p(0,0); c=h.w2p(1,0)
        e=g[0]+(v-G['x'])*G['k']*(c[0]-b[0])*(1); h.path(g,[(g[0]+(e-g[0])*i/9,g[1]) for i in range(1,10)])
    return f
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
b=lambda t,n=1:(lambda h:[h.press(t) for _ in range(n)]) ; K=('k',)
B2=lambda t,u:seq(P('T',t),P('U',u))
SOL={(1,'sweet',0):B2('xb','c'),(1,'sweet',1):X(9),(1,'mild',0):B2('xbxbxb','c'),(1,'mild',1):B2('xxxb','c'),(1,'med',0):seq(B2('xbxbxbxb','c'),X(25)),(1,'med',1):seq(B2('xxxxb','c'),X(8.5)),(1,'spicy',0):seq(B2('xxb','c'),X(11)),(1,'spicy',1):seq(B2('xxxx','c'),X(12)),
(2,'sweet',0):B2('xm','c'),(2,'sweet',1):X(22),(2,'mild',0):B2('xxxm','c'),(2,'mild',1):B2('xmxmxm','c'),(2,'med',0):seq(B2('xxxxm','c'),X(9)),(2,'med',1):seq(B2('xmxmxm','c'),X(11)),(2,'spicy',0):B2('xxx','cb'),(2,'spicy',1):seq(B2('xmxmxmxm','c'),X(12.5)),
(3,'sweet',0):B2('xxb','xd'),(3,'sweet',1):X(8),(3,'mild',0):seq(B2('xxxb','xd'),X(7)),(3,'mild',1):seq(B2('xxb','xxxx'),X(6)),(3,'med',0):seq(off('T.0'),off('U.0')),(3,'med',1):seq(B2('xxxxb','xxd'),X(7.5)),(3,'spicy',0):seq(B2('xxxxb','xxd'),X(9)),(3,'spicy',1):seq(B2('xb','xxxd'),X(6)),
(4,'sweet',0):seq(P('T','x'),X(8)),(4,'sweet',1):seq(off('T.2'),X(15)),(4,'mild',0):seq(off('T.3'),off('T.2'),off('T.1'),P('T','bxbxb'),X(10)),(4,'mild',1):seq(b('Total −',15),X(9)),(4,'med',0):seq(b('Total −',16),P('T','x'),X(7)),(4,'med',1):seq(P('T','xbb'),b('Total −',2),X(10)),(4,'spicy',0):seq(b('Popcorn −',2),off('T.1'),P('T','xbxbxb'),b('Total +',9),X(7)),(4,'spicy',1):seq(off('T.1'),b('Total −',1),X(20.5))}
CHECK=r"""(H)=>{const B=window[H],st=B.T().st,o=[];if(!B.G||B.S.drag)return o;const G=B.G,T=i=>{const e=document.querySelector(`[data-t="${i}"]`);return e?e.textContent:''},V=t=>Function('x','return '+t.replace(/−/g,'-').replace(/×/g,'*').replace(/(\d)\s*([x(])/g,'$1*$2'))(st.x),num=k=>k==='x'?st.x:k==='m'?-st.n.b:st.n[k],row=r=>[...st[r]].reduce((a,k)=>a+num(k),0);
 /* measure every piece drawn on a row, and add them up */
 const at={T:0,U:0},rects=[...document.querySelectorAll('#gOver rect')].filter(e=>e.getAttribute('rx')==='6').map(e=>({x:+e.getAttribute('x')-1,y:+e.getAttribute('y')-1,w:+e.getAttribute('width')+2,d:e.getAttribute('stroke-dasharray')}));rects.forEach(r=>{if(r.y>G.yS)return;const k=Math.abs(r.y-G.y1)<2||Math.abs(r.y-(G.y1-G.h*.36))<2?'T':'U';at[k]+=(r.d?-1:1)*r.w/G.k});
 [['T','t'],['U','u']].forEach(([r,i])=>{const t=T(i);if(t==='–'||t==='?'||!st[r])return;const v=V(t);if(Math.abs(v-at[r])>.03)o.push(r+' drawn '+at[r].toFixed(2)+' said '+t+' = '+v);if(Math.abs(v-row(r))>1e-6)o.push('words')});
 if(T('x')!=='?'&&Math.abs(parseFloat(T('x').replace('≈ ',''))-st.x)>.006)o.push('x');const ok=!!document.querySelector('.sgn.ok');if(st.T&&st.U&&ok!==(Math.abs(at.T-at.U)<.03))o.push('same length? '+at.T+' '+at.U);
 document.querySelectorAll('#keepT tr').forEach(r=>{const c=r.children,p=c[0].textContent.split('='),x=+c[1].textContent.replace('≈ ',''),f=t=>Function('x','return '+t.replace(/−/g,'-').replace(/×/g,'*').replace(/(\d)\s*([x(])/g,'$1*$2'))(x);if(Math.abs(f(p[0])-f(p[1]))>.03)o.push('kept not true '+r.textContent)});return o}"""
