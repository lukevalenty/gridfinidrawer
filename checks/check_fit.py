# 17. Do the parts still go together when the printer is a little off? Every outline of every printed layer is moved out or in, bridged ceilings sag, then each part is pushed onto each other one.
#     check_fit.py [SET ...]       no name: four cabinets that have every kind of joint (it is slow: a minute for the smallest, ten for a large one)
# Squash ribs are left out (they are meant to be in the way), hooks stand bent as far as they need to pass. A part may shift up to 0.3 mm sideways, as a hand lets it.
# Reported: how far the seam stays open at which nothing solid is in the way any more. OK up to 0.15 mm. What is left there may be thinner than 0.05 mm (hooks and plastic give that much) or 0.3 mm3 in all.
from check_common import *
import itertools; JT=m3.JoinType
CASES=[('as drawn',0,0,0),('both 0.10 fat',.1,.1,0),('both 0.15 fat',.15,.15,0),('both 0.15 thin',-.15,-.15,0),('one 0.15 fat, one 0.15 thin, ceilings sag 0.3',.15,-.15,.3),('ceilings sag 0.5',0,0,.5)]
EX=('gb_sq=-0.5','xa_ribs=false','xk_ribs=false','xc_pinch=1.2'); LEFT=.3; REACH=.3
off=lambda c,d:c.offset(d,JT.Miter,2.,24) if abs(d)>1e-9 else c
def layers(m,p,e,sag):     # printed again with that error, a part's bed side down
    ax=AX[p]; up=np.zeros(3); up[ax]=-BED[p]; x=np.zeros(3); x[(ax+1)%3]=1; M=np.c_[np.array([x,np.cross(up,x),up]),np.zeros(3)]; q=m.transform(M); b=q.bounding_box(); lh=.1 if sag else .2; n=int(round((b[5]-b[2])/lh))
    S=[off(q.slice(b[2]+(k+.5)*lh),e) for k in range(n)]
    if sag:
        g=int(round(sag/lh)); T0=list(S)
        for k in range(1,n):
            r=off(off(T0[k]-T0[k-1],-.25),.25)-off(T0[k-1],.05)
            if r.area()>.3:
                for j in range(max(0,k-g),k): S[j]=S[j]+r
    L=[]
    for k,c in enumerate(S):
        if L and abs(c.area()-L[-1][0].area())<1e-6 and (c-L[-1][0]).area()<1e-6: L[-1][2]=k+1
        else: L.append([c,k,k+1])
    return m3.Manifold.batch_boolean([c.extrude((j-i)*lh).translate((0,0,b[2]+i*lh)) for c,i,j in L if c.area()>1e-6],m3.OpType.Add).transform(np.c_[M[:,:3].T,np.zeros(3)])
def crop(m,b,g,keep=None): return m^box(*[np.array([(b[i+3*k] if i!=keep else m.bounding_box()[i+3*k])+(2*k-1)*g for i in range(3)]) for k in(0,1)])
def one(a):
    s,e,p,q,(nm,em,ef,sag)=a; A,B=(piece(s,'full',x,e if x in DRW else 0,extra=EX) for x in(p,q)); a_,b_=A.bounding_box(),B.bounding_box(); b=[max(x,y) for x,y in zip(a_[:3],b_[:3])]+[min(x,y) for x,y in zip(a_[3:],b_[3:])]
    if any(b[i+3]-b[i]<-.05 for i in range(3)): return None
    m=crop(layers(crop(A,b,2.5,AX[p]),p,em,0),b,1.); f=crop(layers(crop(B,b,2.5,AX[q]),q,ef,sag),b,1.); d=np.array(DIR[p],float); t=[np.eye(3)[i] for i in range(3) if not d[i]]
    at_=lambda s_,o:m.translate(tuple((d*s_+t[0]*o[0]+t[1]*o[1]).tolist()))^f; V=lambda s_,o:at_(s_,o).volume()
    thick=lambda s_,o:sum(c.volume() for c in at_(s_,o).decompose() if 2*c.volume()/max(c.surface_area(),1e-9)>.05)
    best=(0.,0.); out=[]
    for s_ in(0.,.05,.1,.15,.2,.3,.5):
        cur=V(s_,best); st=.1
        while cur>.03 and st>.02:
            w=min((V(s_,(best[0]+i*st,best[1]+j*st)),(best[0]+i*st,best[1]+j*st)) for i in(-1,0,1) for j in(-1,0,1) if (i or j) and abs(best[0]+i*st)<=REACH+1e-6 and abs(best[1]+j*st)<=REACH+1e-6)
            if w[0]<cur-1e-4: cur,best=w
            else: st/=2
        cur=min(cur,thick(s_,best)); out.append((s_,cur))
        if cur<=LEFT: break
    return s,e,p,q,nm,out[-1][0] if out[-1][1]<=LEFT else None,min(x for _,x in out)
if __name__=='__main__':
    O=Out('check_fit'); P=[(p,q) for g,nm in((CAB,'cabinet'),(DRW,'drawer')) if os.environ.get('ONLY',nm)==nm for p,q in itertools.permutations(g,2) if not(p=='drawer_floor' or q=='drawer_back' and 'side' in p)]          # the drawer's floor goes first, its back after the sides
    J=[(s,0,p,q,c) for s in (sys.argv[1:] or ['two','min','carry','tall']) for c in CASES for p,q in P]; R={}
    for r in work('check_fit','one',J,4):
        if r: R.setdefault((r[0],r[4],'cabinet' if r[2] in CAB else 'drawer'),[]).append(r)
    for (s,nm,g),L in R.items():
        bad=[r for r in L if r[5] is None or r[5]>.15]; o=max((r[5] for r in L if r[5] is not None),default=0)
        O(not bad,f'{s}: {g}, {nm}: '+(f'every joint closes, seams at most {o:.2f} mm open' if not bad else 'does not close: '+', '.join(f'{short(r[2])} on {short(r[3])} ({r[6]:.1f} mm3 in the way)' for r in bad[:8])))
    sys.exit(O.end()>0)
