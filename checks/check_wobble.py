# 9. One panel alone on the drawer floor: does it stand firm? Each of sides, back and face is leaned out and in about the seam and lifted.
#    check_wobble.py [SET ...]     FITS=0,0.05,-0.05,... errors per face to try (default 0, 0.05 and 0.1 fat, 0.05 and 0.1 thin)    SQ=gb_sq=0.2,... other settings
# (An edge printed fatter holds the panel off by that much, a thinner one lets it come closer: 'seated' follows the edge.)
# 1. The ribs push the panel up until the keels sit in their seats (no ribs in the way: as high as it goes). What the floor's blocks then cut from the
#    ribs is crushed for good, so it is taken away: a crushed rib does not spring back. Ribs that don't reach leave play, and that shows.
# 2. The panel is leaned. For every lean it may shift out, in, up and down to where it presses least. What still presses must be crushed further:
#    volume times CRUSH is the work done, so its slope is the force at the panel's top edge. Opening the seam costs GRIP newtons of friction; the hooks
#    (drawn at rest) stop it after their play. CALCULATED and rough: no bending of the panels, one crushing pressure for ribs and seats.
#    free: lean with less than 1 N at the top     at 5 N: a firm push with one finger. Wanted: at most 0.5 mm at the top at drawn size.
from check_common import *
CRUSH=60.; GRIP=5.; FITS=[float(x) for x in os.environ.get('FITS','0,0.05,0.1,-0.05,-0.1').split(',')]; SQ=os.environ.get('SQ','')
def geo(s,p,e,fit,ribs=True):
    ex=tuple(x for x in SQ.split(',') if x)+(() if ribs else ('gb_sq=-0.5',)); m=bld.load(s,[p],extra=ex,model=SNAP,drawer=e)[p]
    return keep(f'wob {s} {p} {e} {fit} {ex}',lambda:printed(m,p,fit)) if fit else m
def one(a):
    s,e,p,fit=a; F,A,A0=geo(s,'drawer_floor',e,fit),geo(s,p,e,fit),geo(s,p,e,fit,False); d=np.array(DIR[p],float); ax=int(np.argmax(np.abs(d))); l,u=bb(A); lf,uf=bb(F)
    seam=0. if d[ax]<0 else (42.*round((uf[ax]-8)/42)); o=np.zeros(3); o[ax]=seam; o[2]=lf[2]; lo,hi=l.copy(),u.copy(); lo[ax],hi[ax]=seam-14,seam+14; hi[2]=uf[2]+1; B=box(lo-1,hi+1)
    f=F^B; g0=A0^B; g=A^B; g0,g=(mv(x,d*fit) for x in(g0,g)); H=u[2]-lf[2]; k=np.cross([0,0,1.],d); base=vol(g0,f); Z=np.arange(-.3,.61,.01); q=[z for z in Z if vol(mv(g0,(0,0,z)),f)<=.02]
    if not q: return dict(H=H,jam=base)
    z0=max(q); low=min(q); rib=mv(g,(0,0,z0))^f; crushed=max(0.,rib.volume()); area=max(0.,(vol(mv(g,(0,0,z0-.02)),f)-crushed)/.02); g=mv(mv(g,(0,0,z0))-f,(0,0,-z0))
    loose=0. if crushed>1e-3 else next((q for q in np.arange(.01,.6,.01) if vol(mv(g,(0,0,z0-q)),f)>2e-3),.6)      # up and down play that no rib takes up
    def V(w,x,z):
        t=np.radians(w); K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); R=np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K; return (g.transform(tmat(R,o-R@o+d*x+np.array([0,0,z])))^f).volume()+abs(x)*GRIP/CRUSH
    def rest(w,x,z):
        b=V(w,x,z); h=.08
        while h>.004:
            for q in((h,0),(-h,0),(0,h),(0,-h),(h,h),(-h,-h),(h,-h),(-h,h)):
                y=V(w,x+q[0],z+q[1])
                if y<b-1e-5: b,x,z=y,x+q[0],z+q[1]; break
            else: h/=2
        return b,x,z
    v0=V(0,0,z0); D=[.05,.1,.2,.3,.4,.5,.75,1.,1.5,2.,3.,4.]; r={}
    for sg in(1,-1):
        L=[(0.,v0)]; x,z=0.,z0
        for t in D: b,x,z=min((rest(np.degrees(sg*t/H),*y) for y in((x,z),(0.,z0),(0.,z0-loose/2))),key=lambda y:y[0]); L.append((t,b))
        T=np.array(L); fo=np.concatenate([[0],np.maximum(0,np.diff(T[:,1]))/np.diff(T[:,0])*CRUSH]); fo=np.maximum.accumulate(fo); mid=np.concatenate([[0],(T[1:,0]+T[:-1,0])/2])
        r[sg]=[float(np.interp(q,fo,mid)) if fo[-1]>q else 9. for q in(1,5,15)]
    up=next((q for q in np.arange(.01,2.01,.01) if (V(0,0,z0+q)-v0)/.01*CRUSH*0+vol(mv(g,(0,0,z0+q)),f)>.15),9.)
    return dict(H=H,sunk=z0,crushed=crushed,area=area,loose=float(loose),out=r[1],into=r[-1],up=float(up),low=low)
if __name__=='__main__':
    O=Out('check_wobble'); J=[(s,e,p,f) for s in sets(sys.argv[1:]) for e in drawers(s) for p in('drawer_face','drawer_side_left','drawer_back') for f in FITS]
    for (s,e,p,f),r in zip(J,work('check_wobble','one',J,4)):
        g=lambda x:'over 4' if x>=9 else '%.1f'%x; t=f"{s}{f' drawer {e}' if e else ''}: {short(p)} alone on the floor, {(str(abs(f))+(' fat' if f>0 else ' thin')) if f else 'drawn size'}:"
        if 'jam' in r: O(False,t,f"does not go in, {r['jam']:.2f} mm3 in the way;"); continue
        O(f!=0 or max(r['out'][1],r['into'][1])<=.5,f"{t} lean at the top, {r['H']:.0f} mm up: free {g(r['out'][0])} out, {g(r['into'][0])} in; at 5 N {g(r['out'][1])} out, {g(r['into'][1])} in; at 15 N {g(r['out'][2])} out, {g(r['into'][2])} in; lifts {g(r['up'])}, up and down play {r['loose']:.2f}; ribs crushed {r['crushed']:.2f} mm3 on {r['area']:.1f} mm2;")
    sys.exit(O.end()>0)
