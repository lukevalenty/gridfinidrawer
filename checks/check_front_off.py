# Do the fronts come off again, by hand, the way the instructions say, and only then?     check_front_off.py [CASE ...]      on the real shapes
# Ordinary drawers (lib/front_opens.scad): a fin pushed outward by a nail, that end half a millimeter up, the same at the other end, the whole front up. Is there room for a nail, a coin, a finger?
# Slim and low drawers (lib/slim_front.scad): straight on 4 mm too far right, left until the tongue springs out; the tongue pressed, and back. What holds the front; and no front of the highest or the lowest drawer
# goes onto another one. F=0.05: every outline so much fatter.     (PLANT=1: fins that are stuck, tongues that do not spring; check_all.sh -t)
import sys
import check_errors as E
from check_together import *
SE='safe_edges=true'; PLANT=os.environ.get('PLANT')
C1={'1x2, 4 units':G(1,2,2,4,SE),'2x2, 4 units':G(2,2,2,4,SE),'4x4':G(4,4,2,5,SE),'4x4 cover':G(4,4,2,5,SE,V),'3x3, 12 units':G(3,3,2,12,SE),'7x7, 6 units':G(7,7,2,6,SE),'5 wide, 4 units':G(5,2,2,4,SE),'4 wide, 4 units, thin bottom':G(4,2,2,4,SE,'grid_extra_thickness=3'),'3x3, 8 units, low':G(3,3,2,8,SE,'low_drawers=true'),'2x2, 5 units, square edges':G(2,2,2,5,'safe_edges=false'),'8 wide':G(8,2,2,6,SE)}
def lean(m,d):          # the click bent outward by d at its upper end; its root stays
    b=m.bounding_box(); z0,z1=b[2]+1.,b[5]
    def w(p): p=np.array(p); k=np.clip((p[:,2]-z0)/(z1-z0),0,1); p[:,0]+=d*k*k*(3-k)/2; return p
    return m.refine_to_length(2.).warp_batch(w)
def ordinary(c,f=0.):
    D=C1[c]; free=D+['sd_no_spring=true']; q4=('drawer_floor','drawer_side_left','drawer_side_right','drawer_back'); P=[part(D,q) for q in q4]; A=part(D,'drawer_face'); A0=part(free,'drawer_face')
    if f: P=[E.asmade(m,q,f,0,0) for q,m in zip(q4,P)]; A=E.asmade(A,'drawer_face',f,0,0); A0=E.asmade(A0,'drawer_face',f,0,0); up0=2*f; P[0]=P[0].translate((0,0,f))
    else: up0=0
    X=sum(P[1:],P[0]); yo=-f-.01 if f>0 else 0.; A=A.translate((0,yo,up0)); A0=A0.translate((0,yo,up0)); bb_=A0.bounding_box(); w=bb_[3]-bb_[0]; bad=[]; t=[]
    sp=[x for x in (A-A0).decompose() if x.volume()>20]; L=min(sp,key=lambda m:m.bounding_box()[0]); Rr=max(sp,key=lambda m:m.bounding_box()[0]); b=L.bounding_box(); n=echo('check_strength',D)[0]; Lb,tb=n[11],n[12]
    if len(sp)!=2 or v(A,X)>.05+(.6 if f else 0): bad.append(f'closed: {len(sp)} clicks, overlap {v(A,X):.2f}')
    for s,m in((-1,L),(1,Rr)):
        need=next((d for d in np.arange(0,3,.05) if v(lean(m,s*d).translate((0,0,.5)),X)<.01),9); room=next((d for d in np.arange(.3,3,.05) if v(lean(m,s*d),A0)>.05+v(m,A0)),9)
        stay=next((float(z) for z in np.arange(.05,1.2,.05) if v(m.translate((0,0,z)),X)>.05),9); t.append((round(float(need),2),round(float(room),2),f'beside the bump from {stay:.2f} up'))
        if PLANT: room=0
        if need>room-.25: bad.append(f'the fin goes {room:.2f} and has to go {need:.2f}')
        if stay>.5: bad.append('the click comes back under its bump')
    # one end up by 0.5, turned about the hooks of the other one; then both; then up
    def lift(up,base,far):
        th=np.degrees(np.arcsin(up/(w-24)))*far; best=(9e9,)
        for cz in(0,15,30):
            for dx in np.arange(-.6,.61,.2):
                for dz in(0,.1,.2,.3):
                    for dy in(0,-.1,-.2): c=(bb_[3]-12 if far>0 else bb_[0]+12,0,bb_[2]+cz); best=min(best,(v(A0.translate((-c[0],0,-c[2])).rotate((0,float(th),0)).translate((float(c[0]+dx),dy,c[2]+dz)),X),))
        return best[0]
    ups=[(u,round(lift(u,0,1),2)) for u in(.6,.8,1.,1.3)]; one_=ups[0][1]; t.append(('one end up',ups))
    if one_>.3+(.3 if f else 0): bad.append(f'one end alone does not go up: {one_:.2f}')
    m_=.05+(.6 if f else 0); u=max(v(A0.translate((0,-.02,float(z))),X) for z in np.arange(.5,6.3,.3)); o=max(v(A0.translate((0,-float(y),6.25)),X) for y in(.1,1,3,5,8)); 
    if u>m_ or o>m_: bad.append(f'up {u:.2f}, off {o:.2f}')
    # held: both clicks where they are
    h=[v(A.translate(d),X) for d in((0,0,.7),(0,-.6,0))]
    if min(h)<.3: bad.append(f'it does not hold: {h}')
    # room for a nail (1.2 thick, 8 high, 2 deep) and for a coin (2 thick, 2.2 deep), both straight from behind, and the finger's room behind the front
    z1=b[5]-2.; fx=[]
    for th,h_,d in((1.2,8,2.),(2.,8,2.2),(3.2,8,2.2)):
        k=box((b[0]+1.5,-d,z1-h_),(b[0]+1.5+th,14,z1)); fx.append(round(v(k,X+A),2))
    t.append(('nail, coin, 3.2 mm',fx,'finger',round(v(box((bb_[0]+1,.1,z1-9),(-7.45,16,z1)),X),2)))
    if fx[1]>.02: bad.append('no room for a coin')
    F=3*2300*(5*tb**3/12)*(t[0][0]+.1)/Lb**3; k=(Lb-8)**2*(2*Lb+8)/(2*Lb**3); t.append(f'at the fin {F/k:.1f} N, click bends {150*tb*t[0][0]/Lb**2:.2f} %, as far as it goes {150*tb*t[0][1]/Lb**2:.2f} %')
    return not bad,f'{c} {f:+.2f}: {"; ".join(bad) or "comes off"} | (needs, has, stays) {t}'
S_=4.
U=lambda w,d,b,*r:G(w,d,3,5,SE,'drawer_bin_units=["%s","%s","%s"]'%(b,b,b),*r)
C2={f'{b} {w}x{d}{n}':U(w,d,b,*x) for b in('slim','low 2','low 3','markers') for w,d,n,x in((3,3,'',()),(2,2,'',()),(4,4,', cover',(V,)),(5,2,'',()),(7,3,'',()),(8,2,', lock',(K,))) if not(b=='low 2' and w in(3,7)) and not (b=='markers' and w!=4)}
C2['slim 4x3, square edges']=G(4,3,3,5,'safe_edges=false','drawer_bin_units=["slim","slim","slim"]'); C2['low 2 4x3, flat']=U(4,3,'low 2','drawer_bottoms=["flat","flat","flat"]'); C2['low 3 4x3, label']=U(4,3,'low 3','label_holder=true'); C2['slim 1 drawer']=G(3,3,1,5,SE,'drawer_bin_units=["slim"]')
def press(m,d):          # the tongue pressed in by d at the step's height
    b=m.bounding_box(); z0,z1=-.5,17.3
    def w(p): p=np.array(p); k=np.clip((p[:,2]-z0-DZ)/(z1-z0),0,1.1); p[:,1]-=d*k*k*(3-k)/2; return p
    return m.refine_to_length(2.).warp_batch(w)
def slim(c,f=0.):
    global DZ; DZ=0.; D=C2[c]; n=nums(D); bad=[]; info=[]; fronts={}
    for k in range(len(n[3])):
        if k and k<len(n[3])-1 and k>1: continue
        q4=('drawer_floor','drawer_side_left','drawer_side_right'); P=[part(D,q,k) for q in q4]; A=part(D,'drawer_face',k); A0=part(D+['sd_no_spring=true'],'drawer_face',k); yo=0.
        for q,m in zip(q4+('drawer_face',),P+[A]):
            if sum(x.volume()>.05 for x in m.decompose())!=1: bad.append(f'{k} {q} in pieces')
        if f: P=[E.asmade(m,q,f,0,0) for q,m in zip(q4,P)]; A,A0=[E.asmade(m,'drawer_face',f,0,0) for m in(A,A0)]; yo=-max(0,f)-.01*(f>0); A=A.translate((0,yo,0)); A0=A0.translate((0,yo,0))
        X=sum(P[1:],P[0]); T=max((A-A0).decompose(),key=lambda m:m.volume()); m_=.05+(.5 if f else 0); fronts[k]=(A0,X)
        Z_=(0.,) if not f else (0,.05,-.05,.1)
        on=max(min(v(A0.translate((S_,-float(y),z)),X) for z in Z_) for y in(9,7,5.5,4,2.5,1,.3,0)); sl=max(min(v(A0.translate((float(s),-.0,z)),X) for z in Z_) for s in np.arange(0,S_+.01,.25)); ho=min(v(A.translate((0,0,z)),X) for z in Z_)
        if on>m_: bad.append(f'{k} on {on:.2f}')
        if sl>m_: bad.append(f'{k} slide {sl:.2f}')
        if ho>m_: bad.append(f'{k} home {ho:.2f}')
        H=dict(off=(A0,(0,-.5,0)),right=(A,(.6,0,0)),left=(A0,(-.6,0,0)),up=(A0,(0,0,.6)),down=(A0,(0,0,-.6)))
        for q,(m,d) in H.items():
            if v(m.translate(d),X)<.3: bad.append(f'{k} nothing holds it: {q}')
        need=next((d for d in np.arange(0,3,.05) if v(press(T,d).translate((.8,yo*0,0)),X)<.02),9); room=next((d for d in np.arange(.5,4,.05) if v(press(T,d),A0)>.05+v(T,A0)),9)
        pl={q:next((float(t) for t in np.arange(.05,2,.05) if v(m.translate(tuple(t*np.array(d))),X)>.05),9) for q,m,d in(('off',A0,(0,-1,0)),('right',A,(1,0,0)),('left',A0,(-1,0,0)),('up',A0,(0,0,1)),('down',A0,(0,0,-1)))}
        fb=A.bounding_box(); fi=v(box((fb[0]+.3,.05,5.),(-7.45,14,17.)),X); info.append(f'{k}: tongue needs {need:.2f}, has {room:.2f}, play '+', '.join(f'{a} {b:.2f}' for a,b in pl.items())+f', finger {fi:.1f}')
        if PLANT: room=0
        if room-need<.35: bad.append(f'{k} tongue')
    if not f:
        for a,b in itertools.permutations(fronts,2):
            o=min(v(fronts[a][0].translate((float(s),-float(y),float(z))),fronts[b][1]) for s in np.arange(-4,8.1,.5) for z in(0,) for y in(0,))
            if o<.5: bad.append(f'front {a} goes onto drawer {b} ({o:.2f})')
    return not bad,f'{c} {f:+.2f}: {"; ".join(bad) or "goes on, holds, comes off"} | '+' | '.join(info)
if __name__=='__main__':
    O=Out('check_front_off'); f=float(os.environ.get('F','0'))
    for c in sys.argv[1:] or ([*C1,*C2] if not PLANT else ['2x2, 4 units']):
        try: O(*(ordinary(c,f) if c in C1 else slim(c,f)))
        except RuntimeError as x: O(False,f'{c}: {x}')
    O.end()
