# things that are picked up (tools/board/pick.js): mv(id, x, y) puts the middle of a thing at a place on the board
def seq(*a):
    def f(h):
        for o in a:
            if callable(o): o(h)
            else: h.do([o])
        return []
    return f
def drag(h,id,x,y):
    g=h.grab(id)
    if not g: raise Exception('nothing to hold: '+id)
    z=h.ev(f"(z=>z&&[z.x,z.y])((B.things||[]).find(z=>z.id==='{id}'))"); 
    if callable(x) or callable(y) or isinstance(x,str): raise Exception('bad place')
    b=h.p.evaluate("()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"); k=b[2]/h.ev('B.V.W'); dx=(x-z[0])*k; dy=(y-z[1])*k
    h.path(g,[(g[0]+dx*i/10,g[1]+dy*i/10) for i in range(1,11)]); h.p.wait_for_timeout(25)
def M(id,where):                     # where: words of javascript that give [x, y] on the board
    return lambda h:drag(h,id if isinstance(id,str) else id(h),*h.ev(where))
b=lambda t,n=1:(lambda h:[h.press(t) for _ in range(n)]); t=lambda i:('t',i); K=('k',)
def sl(id,js):                       # a handle that slides: js gives its new place [x, y]
    def f(h):
        g=h.grab(id)
        if not g: raise Exception('nothing to hold: '+id)
        z=h.ev(f"(z=>[z.x,z.y])(B.last().hands.find(z=>z.id==='{id}'))"); e=h.ev(js); k=h.p.evaluate("()=>document.getElementById('board').getBoundingClientRect().width")/h.ev('B.V.W'); h.path(g,[(g[0]+(e[0]-z[0])*k*i/10,g[1]+(e[1]-z[1])*k*i/10) for i in range(1,11)]); h.p.wait_for_timeout(25)
    return f
