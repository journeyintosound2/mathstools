URL='interactive-tools/stage-4/algebra/substitution/'; HOOK='__OUTSUB__'
def sl(id,v):
    def g(h):
        p=h.grab(id); t=h.st(); e=[p[0]+h.w2p(v(t) if callable(v) else v,0)[0]-h.w2p(t['a']*t['x']+t['y'] if id=='y' else t['x'],0)[0]];   # by how far, as the handle for x stands aside when y's is beside it
        h.path(p,[(p[0]+(e[0]-p[0])*i/8,p[1]) for i in range(1,9)])
    return g
X=lambda n:sl('x',n); Y=lambda n:sl('y',lambda s:s['a']*s['x']+n)
def box(i,j):                      # drag box i to place j
    def g(h):
        M=h.ev('({g:B.M.g,y:B.M.y})'); p=h.grab('o%d'%i); w=h.ev('B.V.W'); r=h.p.evaluate("()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.left,r.top]}"); x=r[0]+M['g']*(j+1.6); h.path(p,[(p[0]+(x-p[0])*i_/8,p[1]-(30 if 0<i_<8 else 0)) for i_ in range(1,9)])
    return g
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
b=lambda t:('b',t); V=('t','v')
SOL={(1,'sweet',0):seq(X(5),V),(1,'sweet',1):seq(X(6)),(1,'mild',0):seq(X(4)),(1,'mild',1):seq(b('More x'),b('More x'),b('+ 1')),(1,'med',0):seq(b('More x'),b('More x'),b('More x')),(1,'med',1):seq(X(7)),(1,'spicy',0):seq(b('More x'),b('+ 1'),b('+ 1')),(1,'spicy',1):seq(X(0)),
(2,'sweet',0):seq(box(0,1)),(2,'sweet',1):seq(box(1,0)),(2,'mild',0):seq(box(1,0)),(2,'mild',1):seq(X(0),box(0,1)),(2,'med',0):seq(box(2,0),box(1,2)),(2,'med',1):seq(box(0,2)),(2,'spicy',0):seq(box(0,2)),(2,'spicy',1):seq(box(0,1),X(4)),
(3,'sweet',0):seq(X(4),Y(5),V),(3,'sweet',1):seq(X(6),Y(3)),(3,'mild',0):seq(X(4),Y(4)),(3,'mild',1):seq(X(3)),(3,'med',0):seq(X(4),Y(4),('k',),X(2),Y(5),('k',),X(0),Y(6),('k',)),(3,'med',1):seq(X(5),Y(4)),(3,'spicy',0):seq(X(4),Y(6)),(3,'spicy',1):seq(b('More x'),b('More x'),b('More y'),b('More y'),b('More y')),
(4,'sweet',0):seq(X(-3)),(4,'sweet',1):seq(X(-5)),(4,'mild',0):seq(X(-2)),(4,'mild',1):seq(X(-4)),(4,'med',0):seq(X(4),X(-4)),(4,'med',1):seq(b('−x²')),(4,'spicy',0):seq(X(-3)),(4,'spicy',1):seq(X(3),X(-4))}
# what the sentence says, worked out again from its own words
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],q=id=>document.querySelector(`[data-t="${id}"]`),N=t=>parseFloat(t.replace('−','-')),e=q('e'),v=q('v').textContent;if(v==='?'||e.textContent==='?')return o;const f=e.querySelector('.bfr');let E=f?`((${f.children[0].textContent})/(${f.children[1].textContent}))`+e.textContent.replace(f.textContent,''):e.textContent;if(f&&e.textContent!==f.textContent){return o}
 E=E.replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/²/g,'**2').replace(/(\\d|\\))(?=[xy(])/g,'$1*').replace(/-\\(?x\\)?\\*\\*2/g,m=>'-(x**2)').replace(/^-\\(x/,'0-(x');let r;try{r=Function('x','y','return '+E)(st.x,st.y||0)}catch(z){o.push('cannot read '+E+' '+z);return o}if(Math.abs(r-N(v))>.006)o.push(e.textContent+' at '+st.x+','+st.y+' is '+r+' said '+v);
 if(B.S.tab===1||B.S.tab===3){const w=[...document.querySelectorAll('#gUnder rect')].reduce((s,e)=>s+ +e.getAttribute('width'),0)/B.L.k;if(Math.abs(w-N(v))>.2)o.push('bars '+w.toFixed(1)+' said '+v)}return o}"""
