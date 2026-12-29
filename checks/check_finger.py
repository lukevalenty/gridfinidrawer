# 21. The drawer lock's finger: the same on every kind of drawer, one a side.
#     check_finger.py [KIND ...]      no name: every kind      PLANT=1: a finger that is 0.3 too low and too short must give BAD
# Both sides of an upper drawer of each kind. tip: where the finger ends, its front face, its height at the tip: the same for all. Locked: at least 1.9 mm2 of it stand behind the
# frame, also with the drawer 0.6 lower (settled on its sliders). Unlocked: it touches nothing on its way out, also 0.6 lower (without sliders: 0.2).
from check_common import *
L=['covered_drawers=true','drawer_lock="blade"','label_holder=false']
def cab(u,sl='sliders',n=2,*more): q=lambda x:f'"{x}"' if isinstance(x,str) else str(x); return [f'num_drawers={n}','drawer_bin_units=['+','.join([q(u)]*n)+']','drawer_slides_each=['+','.join([f'"{sl}"']*n)+']',*L,*more]
S,F,B='drawer_side_','drawer_floor','drawer_body'
KINDS={'4 units, sliders':(cab(4),S),'6 units, sliders':(cab(6),S),'12 units, sliders':(cab(12),S),'6 units, sliders, open':([x for x in cab(6) if 'covered' not in x],S),
       '4 units, simple':(cab(4,'simple'),B),'6 units, simple':(cab(6,'simple'),B),'6 units, simple, one piece':(cab(6,'simple',2,'simple_drawer_build="one_piece"'),B),
       '6 units, sliders, lock spring':(cab(6,'sliders',2,'lock_type="spring"'),S),'6 units, simple, lock spring, 3 wide':(cab(6,'simple',2,'lock_type="spring"','grid_width=3'),B),'slim, lock spring, 3 wide':(cab('slim','sliders',2,'lock_type="spring"','grid_width=3'),S),'low 2, sliders, lock spring':(cab('low 2','sliders',2,'lock_type="spring"'),S),'low 3, simple, lock spring':(cab('low 3','simple',4,'lock_type="spring"'),F),'thin, sliders, lock spring':(cab('one layer','sliders',4,'lock_type="spring"'),F),'thin, simple, lock spring, 6 wide':(cab('one layer','simple',4,'lock_type="spring"','grid_width=6'),F),
       'slim':(cab('slim'),S),'low 2, sliders':(cab('low 2'),S),'low 3, sliders':(cab('low 3'),S),
       'thin, simple':(cab('one layer','simple',4),F),'thin markers, simple':(cab('one layer','simple',4,'drawer_bottom="markers"'),F),'low 2, simple':(cab('low 2','simple',4),F),'low 3, simple':(cab('low 3','simple',4),F),'thin, sliders':(cab('one layer','sliders',4),F)}
LEAST=1.9
def one(k):
    s,p=KINDS[k]; n=numbers(s); zk=n['z'][1]; mid=sum(n['cab'][:2]); P0=piece(s,'portal',extra=('lock_s=0',)); P1=piece(s,'portal',extra=('lock_s=12',)); o=[]
    leg=bb(P0)[0][0]          # the frame's outer face; the leg is 2.6 thick, 2.5 .. 7 from the front
    for side in('left','right'):
        m=bld.man(files(s,'full',p+side if p==S else p,1)); A,B0,B1=m,P0,P1
        if side=='right': A,B0,B1=(x.mirror((1,0,0)).translate((mid,0,0)) for x in(A,B0,B1))
        A=mv(A^box((-60,-5,-60),(3,30,400)),(0,0,zk)); B0,B1=(x^box((-60,-5,-60),(3,30,900)) for x in(B0,B1))
        f=A^box((-60,5,-60),(leg+2.6,30,900)); g=[x for x in f.decompose() if x.volume()>.05]
        if os.environ.get('PLANT') and side=='left': f=mv(f,(.3,0,-.3)); A=mv(A,(.3,0,0))
        if not g: o.append((False,f'{k}, {side}: no finger',None)); continue
        t=bb(f)[0][0]; e=bb(f^box((t,-9,-60),(t+.05,40,900))); tip=[round(float(x),2) for x in(t-leg,bb(f)[0][1],e[1][2]-e[0][2])]
        V=lambda M,y,z=0:(M^mv(A,(0,-y,z))).volume(); a=[]; low=(0,-.3,-.6) if p==S or k=='thin, sliders' else (0,-.2)
        for z in low:
            y=next((y for y in np.arange(0,3,.02) if V(B0,y,z)>.02),None); a.append(0. if y is None else round((V(B0,y+.45,z)-V(B0,y+.25,z))/.2,2))
        free=max(V(B1,y,z) for y in np.arange(0,16,.5) for z in low); o.append((len(g)==1 and a[0]>=LEAST and min(a)>=LEAST and V(B0,0)<.02 and free<.02,f'{k}, {side}: {len(g)} finger, tip {tip}, holds on {a} mm2 (settled 0, 0.3, 0.6), unlocked touches {free:.2f} mm3',tip))
    return o
if __name__=='__main__':
    O=Out('check_finger'); T=[]
    for r in work('check_finger','one',sys.argv[1:] or list(KINDS)):
        for ok,t,tip in r: O(ok,t); T+=[tip] if tip else []
    d=[max(x)-min(x) for x in zip(*T)] if T else [9]; O(max(d[:2])<.03 and d[2]<.15,'the same tip everywhere: the largest differences (how far behind the frame, front face, height) are',[round(x,2) for x in d])
    sys.exit(bool(O.end()))
