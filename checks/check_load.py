# 13. Which solid faces carry the weight?  check_load.py [SET ...]      Springs, hooks and squash ribs are left out: what is counted here is solid on solid.
# A part is pressed on its neighbour the way the load goes. First contact: how far it moves until solid meets solid (0 = they touch as drawn).
# Area: how fast the common volume grows from there on, over the first 0.03 mm and over the next (parts printed a little uneven settle on more).
# Loads. Cabinet: STACK filled cabinets of KG on each other, the weight shared by two walls 60 to 40. Carried by the handle: KG twice (a jerk). Drawer: the heaviest
# a drawer of its size gets (strength_drawer.py: 4.5 kg per litre of screws, at most 14 kg), twice for a hard set-down, one side taking 60 %.
# PLA takes about 60 MPa in compression for a short time; 5 MPa is a fair limit for years. PASS: under 5 MPa and at least 10 mm2.
# Cabinet lifted by its handle: there the hooks carry (no solid stop upward), see strength_cabinet.py.
from check_common import *
STACK=3; KG=14.8; G=9.81; LIM=5.; EX=('gb_sq=-0.5','xa_ribs=false')
def solid(s,p,e=0): return piece(s,'rest',p,e,extra=EX)
def face(A,B,v,most=1.2,late=0.):          # A pressed on B along v
    v=np.array(v,float); f=lambda d:(mv(A,v*d)^B); V0=f(0).volume(); a,b=-.3,most
    if f(b).volume()-V0<.02: return None
    if V0<.02: a=0.
    for _ in range(12): c=(a+b)/2; a,b=(c,b) if f(c).volume()<.004 else (a,c)
    b+=late; x=[f(b+d).volume() for d in(.002,.032,.062)]; m=f(b+.03); k=[(round(c.volume()/.03,1),np.round(c.bounding_box(),1).tolist()) for c in sorted(m.decompose(),key=lambda c:-c.volume()) if c.volume()>.03]
    return round(b,2),(x[1]-x[0])/.03,(x[2]-x[1])/.03,k
def one(a):
    s,G_,e=a; o=[]; n=numbers(s); W,D,_=n['n']
    if G_=='cab':
        P={p:solid(s,p) for p in CAB}; w=STACK*KG*G*.6; c=KG*G*2*.6
        J=[('standing, stacked','cabinet_side_left','cabinet_bottom',(0,0,-1),w),('standing, stacked','cabinet_top','cabinet_side_left',(0,0,-1),w),('standing, stacked','cabinet_back','cabinet_bottom',(0,0,-1),None),('standing, stacked','cabinet_top','cabinet_back',(0,0,-1),None),
           ('pushed from the front','cabinet_side_left','cabinet_back',(0,1,0),100.),('pushed from the side','cabinet_side_left','cabinet_back',(1,0,0),100.),('pushed from the side','cabinet_side_left','cabinet_top',(1,0,0),50.),('pushed from the side','cabinet_side_left','cabinet_bottom',(1,0,0),50.)]
    else:
        P={p:solid(s,p,e) for p in DRW}; u=n['u'][e]; H=(u*7-.8); kg=min(14.,W*D*.42**2*max(.1,(H-5)/100)*4.5); f=kg*G*2
        J=[('full drawer','drawer_floor','drawer_side_left',(0,0,-1),f*.6),('full drawer, slammed shut','drawer_floor','drawer_back',(0,1,0),f),('full drawer, pulled hard','drawer_floor','drawer_face',(0,-1,0),150.),('lifted by the face','drawer_floor','drawer_face',(0,0,-1),max(30.,f/2)),('leaned on the open face','drawer_face',('drawer_floor','drawer_side_left','drawer_side_right'),(0,0,-1),100.),
           ('face pushed in','drawer_face',('drawer_floor','drawer_side_left','drawer_side_right'),(0,1,0),150.),('load leans on the side','drawer_floor','drawer_side_left',(-1,0,0),f/2)]
    for t,p,q,v,N in J:
        if t.startswith('carried'): A,B=[piece(s,'full',x,extra=EX) for x in(p,q)]          # (a T post's barb sits over an arm; pulled up, the arm's nose is squeezed between barb and two shelves: solid all the way)
        else: A=P[p]; B=P[q] if isinstance(q,str) else m3.Manifold.batch_boolean([P[x] for x in q],m3.OpType.Add)
        r=face(A,B,v,late=.16 if t.startswith('carried') else 0.); o.append(           # (carried: the tips of the short hooks touch first, at 0.30, and give way; the T posts take over 0.1 mm later)
            (t,p,q,v,N,r))
    return s,G_,e,o
if __name__=='__main__':
    O=Out('check_load'); J=[(s,'cab' if g is CAB else 'drw',e) for s in sets(sys.argv[1:]) for g,ee in part_groups(s) for e in ee]
    for s,g,e,o in work('check_load','one',J):
        for t,p,q,v,N,r in o:
            way={(0,0,-1):'down',(0,0,1):'up',(0,1,0):'to the rear',(0,-1,0):'to the front',(1,0,0):'inward',(-1,0,0):'outward'}[tuple(v)]; h=f"{s}{f' drawer {e}' if e else ''}: {t}: {short(p)} on {short(q) if isinstance(q,str) else ' and '.join(short(x) for x in q)}, {way}:"
            if r is None: O(N is None,h,'no solid stop within 1.2 mm'); continue
            d,a1,a2,k=r; a=max(a1,.1); c=t.startswith('carried'); O(N is None or (N/a<(40. if c else LIM) and a>=(2 if c else 10)),h,f"solid after {d:.2f} mm, {a1:.0f} mm2 in {len(k)} faces ({a2:.0f} once pressed together)"+(f"; {N:.0f} N, {N/a:.2f} MPa" if N else '')+f"; largest {k[0][0] if k else 0:.0f} mm2 at {k[0][1] if k else ''}")
    sys.exit(O.end()>0)
