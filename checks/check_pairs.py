# 18. Two drawer parts alone, in the order one builds: how far do they lean, and what push makes the joint give way?
#     check_pairs.py [SET ...]      FITS=0,-0.05,-0.1 errors per face to try      SQ=name=value,... other settings      ONLYP=floor+side,... only these pairs
# Every push is taken 50 mm away from the joint, square to the panel, so that all pairs compare. Out: away from the drawer's inside (corners: the angle opens).
# Free: the lean with less than 1 N. Gives way: the push at which it has leaned 2 degrees (1.75 mm at 50 mm).
# How it is worked out: check_wobble.py. The panel is leaned step by step, for every lean it shifts to where it presses least, what still presses is crushed
# (60 N/mm2), hooks stand at rest and count as solid once their play is used up. No part bends. CALCULATED and rough.
from check_common import *
CRUSH=60.; GRIP=5.; ARM=50.; FITS=[float(x) for x in os.environ.get('FITS','0,-0.05,-0.1').split(',')]; SQ=os.environ.get('SQ',''); NEED=5.
PAIRS={'floor+side':('drawer_side_left','drawer_floor'),'floor+face':('drawer_face','drawer_floor'),'floor+back':('drawer_back','drawer_floor'),'side+back':('drawer_back','drawer_side_left'),'side+face':('drawer_face','drawer_side_left')}
def geo(s,p,e,fit,ribs=True):
    ex=tuple(x for x in SQ.split(',') if x)+(() if ribs else ('gb_sq=-0.5','xk_ribs=false')); m=bld.load(s,[p],extra=ex,model=SNAP,drawer=e)[p]
    return keep(f'wob {s} {p} {e} {fit} {ex}',lambda:printed(m,p,fit)) if fit else m
def one(a):
    s,e,name,fit=a; p,q=PAIRS[name]; F=geo(s,q,e,fit); d=np.array(DIR[p],float); ax=int(np.argmax(np.abs(d)))
    return lean(F,geo(s,p,e,fit),geo(s,p,e,fit,False),d,0. if d[ax]<0 else 42.*round((bb(F)[1][ax]-8)/42),q=='drawer_floor',fit)
def lean(F,A,A0,d,seam,low,fit):          # A: the part pushed on, along -d; A0: the same without ribs; F: the other one
    ax=int(np.argmax(np.abs(d))); l,u=bb(A); lf,uf=bb(F); t=np.array([0,0,1.]) if low else np.array([1.,0,0]); o=np.zeros(3); o[ax]=seam; o[2]=lf[2] if low else 0
    lo,hi=np.maximum(l,lf)-3,np.minimum(u,uf)+3; lo[ax],hi[ax]=seam-14,seam+14; B=box(lo,hi); f=F^B; g0,g=(mv(x^B,d*fit) for x in(A0,A)); k=np.cross(t,d); base=vol(g0,f)
    Z=np.arange(-.4,.61,.01); w=[z for z in Z if vol(mv(g0,t*z),f)<=.02]
    if not w: return dict(jam=float(base))
    z0=max(w) if low else (min(w)+max(w))/2; g=mv(mv(g,t*z0)-f,t*-z0) if low else g      # (ribs crushed by the pushing on stay crushed)
    def V(wd,x,z):
        r=np.radians(wd); K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); R=np.eye(3)+np.sin(r)*K+(1-np.cos(r))*K@K; return (g.transform(tmat(R,o-R@o+d*x+t*z))^f).volume()+abs(x)*GRIP/CRUSH
    def rest(wd,x,z):
        b=V(wd,x,z); h=.08
        while h>.004:
            for c in((h,0),(-h,0),(0,h),(0,-h),(h,h),(-h,-h),(h,-h),(-h,h)):
                y=V(wd,x+c[0],z+c[1])
                if y<b-1e-5: b,x,z=y,x+c[0],z+c[1]; break
            else: h/=2
        return b,x,z
    v0=V(0,0,z0); D=[.05,.1,.2,.3,.4,.5,.75,1.,1.5,2.,3.,4.]; r={}
    for sg in(1,-1):
        E=[(0.,v0)]; x,z=0.,z0
        for D_ in D: b,x,z=min((rest(np.degrees(sg*D_/ARM),*y) for y in((x,z),(0.,z0),(0.,min(w)),(0.,max(w)))),key=lambda y:y[0]); E.append((D_,b))
        T=np.array(E); fo=np.concatenate([[0],np.maximum(0,np.diff(T[:,1]))/np.diff(T[:,0])*CRUSH]); fo=np.maximum.accumulate(fo); mid=np.concatenate([[0],(T[1:,0]+T[:-1,0])/2]); dg=lambda m:float(np.degrees(m/ARM))
        r[sg]=[dg(np.interp(1,fo,mid)) if fo[-1]>1 else 9.,dg(np.interp(5,fo,mid)) if fo[-1]>5 else 9.,float(np.interp(1.75,mid,fo))]
    # which way k turns: +: the far end moves along -d or +d
    s_=np.sign(np.dot(np.cross(k,t if low else np.array([0,0,1.])),d)) if low else 1.
    return dict(out=r[1 if s_>=0 else -1],into=r[-1 if s_>=0 else 1])
if __name__=='__main__':
    O=Out('check_pairs'); P=os.environ['ONLYP'].split(',') if os.environ.get('ONLYP') else list(PAIRS); J=[(s,e,n,f) for s in sets(sys.argv[1:]) for e in drawers(s) for n in P for f in FITS]
    for (s,e,n,f),r in zip(J,work('check_pairs','one',J,4)):
        t=f"{s}{f' drawer {e}' if e else ''}: {n}, {(f'{abs(f):g}'+(' fat' if f>0 else ' thin')) if f else 'as drawn'}:"
        if 'jam' in r: O(False,t,f"does not go in, {r['jam']:.2f} mm3 in the way;"); continue
        g=lambda x:'falls over' if x>=9 else f'{x:.1f} deg'; w=lambda N:'over 100 N' if N>100 else f'{N:.0f} N'; a,b='outwards','inwards'
        O(f!=0 or min(r['out'][2],r['into'][2])>=NEED and max(r['out'][1],r['into'][1])<=.6,f"{t} {a}: free {g(r['out'][0])}, at 5 N {g(r['out'][1])}, gives way at {w(r['out'][2])}; {b}: free {g(r['into'][0])}, at 5 N {g(r['into'][1])}, gives way at {w(r['into'][2])};")
    sys.exit(O.end()>0)
