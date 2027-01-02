from kl import mv,seq,M,b,on,off,both,add,pair,pile,CHECK
URL='interactive-tools/stage-4/algebra/is-it-true/'; HOOK='__ITB2__'
def N(v):
    def f(h):
        p=h.grab('n'); e=h.w2p(v,0); h.path(p,[(p[0]+(e[0]-p[0])*i/9,p[1]) for i in range(1,10)]); h.p.wait_for_timeout(20)
    return f
K=('k',)
SOL={(1,'sweet',0):on('R','1',5),(1,'sweet',1):seq(on('L','1'),on('R','1')),(1,'mild',0):on('R','1',6),(1,'mild',1):on('R','1',5),(1,'med',0):seq(on('R','b'),on('R','1',4)),(1,'med',1):seq(on('R','b',2),on('R','1',4)),(1,'spicy',0):seq(on('R','1',6),K,add('1'),K,add('b'),K),(1,'spicy',1):seq(on('L','b',2),on('L','1',3),on('R','1',11)),
(2,'sweet',0):N(4),(2,'sweet',1):seq(N(3),N(6)),(2,'mild',0):seq(N(2),N(8),N(5)),(2,'mild',1):N(4),(2,'med',0):seq(N(5),N(1),N(7)),(2,'med',1):seq(N(5),N(3),N(7)),(2,'spicy',0):N(3.5),(2,'spicy',1):N(6),
(3,'sweet',0):seq(on('L','b'),on('R','1',3)),(3,'sweet',1):seq(on('L','b',2),on('R','1',8)),(3,'mild',0):seq(on('L','b',2),on('L','1'),on('R','1',11)),(3,'mild',1):add('1',3),(3,'med',0):seq(on('L','b'),on('L','m'),on('R','1',3)),(3,'med',1):seq(on('L','b',2),on('R','b'),on('R','1',3),on('L','m')),(3,'spicy',0):seq(on('R','b'),on('R','1',6),on('L','1',8)),(3,'spicy',1):seq(on('L','b',2),on('R','1',12))}
