URL='interactive-tools/stage-4/algebra/two-ways-back/'; HOOK='__TWBB__'
def X(*vs): return lambda h:[h.to('x',v,0) for v in vs] and None
def Cc(v): return lambda h:h.to('c',h.ev('B.L.v(B.last().hands.find(z=>z.id==="c").x)'),v)
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
b=lambda t,n=1:(lambda h:[h.press(t) for _ in range(n)]); K=('k',); Z=('b','Zoom in')
SOL={(1,'sweet',0):X(3,-3),(1,'sweet',1):X(-4),(1,'mild',0):X(5,-5),(1,'mild',1):X(0),(1,'med',0):X(-3,2,0),(1,'med',1):X(1.5,-1.5),(1,'spicy',0):seq(b('The area we want + 1',3),X(-6,6)),(1,'spicy',1):seq(X(3),K,X(3.5),K),
(2,'sweet',0):X(3,4),(2,'sweet',1):X(3.1,3.2),(2,'mild',0):seq(X(4,5),Z,X(4.4,4.5)),(2,'mild',1):X(-4,-5),(2,'med',0):seq(X(7,7.1),Z,X(7.07,7.08)),(2,'med',1):seq(X(8,9),Z,X(8.6,8.7)),(2,'spicy',0):seq(X(1.4,1.5),Z,X(1.41,1.42)),(2,'spicy',1):seq(X(-5.4,-5.5),Z,X(-5.47,-5.48)),
(3,'sweet',0):seq(b('Share 18 into 2')),(3,'sweet',1):X(3,-3),(3,'mild',0):X(4,-4),(3,'mild',1):X(5),(3,'med',0):seq(X(2),K,b('(3x)²'),K),(3,'med',1):X(2.5,-2.5),(3,'spicy',0):X(2,-2),(3,'spicy',1):X(.5,-.5),
(4,'sweet',0):X(6),(4,'sweet',1):X(6,-6),(4,'mild',0):Cc(0),(4,'mild',1):Cc(-5),(4,'med',0):Cc(25),(4,'med',1):Cc(20),(4,'spicy',0):Cc(4),(4,'spicy',1):seq(Cc(18),('t','n'))}
CHECK=r"""(H)=>{const B=window[H],st=B.T().st,o=[],t=B.S.tab,T=i=>{const e=document.querySelector(`[data-t="${i}"]`);return e?e.textContent.replace(/−/g,'-').replace('≈ ',''):''},L=B.L,q=s=>[...document.querySelectorAll(s)];if(B.S.drag)return o;const x=parseFloat(T('x')),near=(a,b,e)=>Math.abs(a-b)<(e||.03);
 if(T('x')==='?')return o;const hx=B.last().hands.find(z=>z.id==='x').x;if(!near(t===2?L.v(hx)*st.sg:L.v(hx),x,.02))o.push('handle '+L.v(hx)+' said '+x);
 if(t===1){const r=q('#gUnder .sqN')[0];if(r){const w=+r.getAttribute('width')/L.k;if(!near(w*w,x*x,.15))o.push('square '+w*w+' for '+x);if(T('a')!=='?'&&!near(+T('a'),x*x,1e-6))o.push('area '+T('a'));const l=+r.getAttribute('x');if(x<0&&!near(l,L.X(x),.2)||x>0&&!near(l,L.X(0),.2))o.push('wrong side')}st.f.forEach(v=>{if(!near(v*v,+T('c')==+T('c')?+T('c'):st.c,1e-6))o.push('found '+v)})}
 if(t===2&&T('a')!=='?'){if(!near(+T('a'),x*x,1e-5))o.push('area '+T('a')+' at '+x);if(st.lo!=null&&!(st.lo*st.lo<st.c)||st.hi!=null&&!(st.hi*st.hi>st.c))o.push('bounds '+st.lo+' '+st.hi)}
 if(t===3&&T('t')!=='?'&&!near(+T('t'),st.w?(st.n*x)**2:st.n*x*x,1e-6))o.push('total '+T('t'));
 if(t===4){q('#gUnder .dt').forEach(e=>{const a=+e.dataset.x;if(!near(L.v(+e.getAttribute('cx')),a)||!near(L.w(+e.getAttribute('cy')),a*a,.2))o.push('dot '+a)});const n=T('n');if(n!=='?'&&n!==(st.c>0?'two':st.c===0?'one':'none'))o.push('how many '+n+' for '+st.c)}return o}"""
