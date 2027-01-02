URL='interactive-tools/stage-4/measurement-space/circumference-of-a-circle/'; HOOK='__BIT__'
import math
PI=math.pi
def roll(t): return lambda s:('by','go',t*PI*s['d']-s['t']*PI*s['d'],0)
def size(d): return lambda s:('to','sz',s['t']*PI*s['d'],d)
def pull(k):                       # turn the end of the string on to k widths, going round with the finger
    def f(h):
        s=h.st(); L=h.ev('B.L'); g=h.grab('en'); b=h.p.evaluate("()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.left,r.top]}"); c=(b[0]+L['cx'],b[1]+L['cy']); a0=math.atan2(g[0]-c[0],c[1]-g[1]); R=math.hypot(g[0]-c[0],g[1]-c[1]); d=2*(k-s['k']); n=max(8,int(abs(d)/.12)); h.path(g,[(c[0]+R*math.sin(a0+d*i/n),c[1]-R*math.cos(a0+d*i/n)) for i in range(1,n+1)])
    return f
def close(k):                      # the purple handle, close up
    def f(h):
        s=h.st(); L=h.ev('B.L'); g=h.grab('mg'); dx=(k-s['k'])*L['k']*s['z']; h.path(g,[(g[0]+dx*i/8,g[1]) for i in range(1,9)])
    return f
def nud(id,key,n): return lambda h:(h.p.evaluate("id=>document.querySelector(`#board .hold[data-k='${id}']`).focus()",id),[h.key(key) for _ in range(n)])
def seq(*a):
    def f(h):
        for o in a:
            if hasattr(o,'__call__') and getattr(o,'__name__','')=='f' : o(h)
            elif callable(o) and o.__code__.co_varnames[:1]==('h',): o(h)
            else: h.do([o])
        return []
    return f
t=lambda d:('to','rt',d,d/2+1.7)
SOL={(1,'sweet',0):[roll(1)],(1,'sweet',1):[size(6),roll(1)],(1,'mild',0):[roll(1),('k',),('b','Back to the start'),size(8),roll(1),('k',),('b','Back to the start'),size(10),roll(1),('k',)],(1,'mild',1):[size(6.5)],
(1,'med',0):[roll(1.2),roll(2)],(1,'med',1):[roll(.5)],(1,'spicy',0):[lambda s:('by','go',3*s['d'],0)],(1,'spicy',1):[size(8),roll(1)],
(2,'sweet',0):seq(pull(3)),(2,'sweet',1):seq(pull(3.14)),(2,'mild',0):seq(('b','×10'),close(3.142)),(2,'mild',1):seq(pull(3.24)),
(2,'med',0):[('b','×10'),('b','Try 22/7'),('b','Try 3.14')],(2,'med',1):seq(nud('sz','ArrowLeft',3)),(2,'spicy',0):seq(('b','×100'),close(3.1416)),(2,'spicy',1):seq(('b','×1000'),close(3.14159)),
(3,'sweet',0):[t(10),('t','c')],(3,'sweet',1):[t(7)],(3,'mild',0):[lambda s:t(2*s['d'])],(3,'mild',1):[t(8)],(3,'med',0):[('to','en',30,0)],(3,'med',1):[('to','en',28,0)],(3,'spicy',0):[('to','en',25,0)],(3,'spicy',1):[t(8.5)],
(4,'sweet',0):[lambda s:('by','li',1,0),('t','e')],(4,'sweet',1):[('by','li',1,0)],(4,'mild',0):[('to','sz',3,8)],(4,'mild',1):[('by','li',1.1,0)],(4,'med',0):[('to','sz',6.5,8),('by','li',1,0)],(4,'med',1):[('by','li',.5,0)],(4,'spicy',0):[('by','li',1.6,0)],(4,'spicy',1):[('by','li',1,0)]}
CHECK="""(H)=>{const B=window[H],st=B.T().st,o=[],N=(a,b,e)=>Math.abs(a-b)<(e||.06),t=id=>{const e=document.querySelector(`[data-t="${id}"]`);return e?parseFloat(e.textContent.replace('≈','').replace('−','-')):NaN},L=document.querySelectorAll('#gOver path');
 if(B.S.tab===1){const d=t('d'),c=t('c'),k=t('k'),F=B.F,w=document.querySelector('#gZones [data-k=wh]').getBBox(),x=w.x+w.width/2,roll=(x-F.X(0))/F.k;if(!isNaN(c)&&!N(c,roll,.25))o.push('rolled '+roll.toFixed(2)+' said '+c);if(!isNaN(d)&&!N(w.width/F.k,d,.12))o.push('size');if(!isNaN(k)&&!N(k,roll/(w.width/F.k),.06))o.push('widths '+k);const mk=[...document.querySelectorAll('#gOver circle')].pop(),a=Math.atan2(+mk.getAttribute('cx')-x,-(+mk.getAttribute('cy')-(w.y+w.height/2)))/(2*Math.PI),turn=((a-.5)%1+1)%1,want=((roll/(Math.PI*w.width/F.k))%1+1)%1;const e=Math.abs(turn-want);if(Math.min(e,1-e)>.02)o.push('mark turned '+turn.toFixed(3)+' rolled '+want.toFixed(3))}
 if(B.S.tab===3){const d=t('d'),c=t('c');if(!isNaN(d)&&!isNaN(c)&&!N(c,Math.PI*d,.08))o.push('edge '+c+' of '+d)}
 if(B.S.tab===4){const g=t('g'),e=t('e');if(!isNaN(e)&&!isNaN(g)&&!N(e,2*Math.PI*g,.06))o.push('extra')}return o}"""
