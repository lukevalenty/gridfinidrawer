# 15. Look from outside at every seam of the assembled cabinet: where does an opening wider than 0.5 mm lead deeper than 0.8 mm under the outer surface?   check_seams.py [SET ...]
# A ball of radius R starts outside; the outer surface is what a ball of 2.5 mm radius can touch. The inside of the cabinet counts as filled.
from check_common import *
EX=('feet=false','foot_dimples=false','sbs_enable=false')      # what is meant to be open there: recesses for feet, pockets for joining cabinets; and the walls stand 9 mm behind the front (the drawer faces cover that, and the lock bar's groove starts there)
import scipy.ndimage as N
H=.25
def raster(m,lo,n):        # solid at the centres of a grid of H
    G=np.zeros((n[2],n[1],n[0]+1),np.int8); l,u=bb(m)
    for k in range(max(0,int((l[2]-lo[2])/H)),min(n[2],int((u[2]-lo[2])/H)+1)):
        for P in m.slice(float(lo[2]+(k+.5)*H)).to_polygons():
            P=np.asarray(P,float); a,b=P,np.roll(P,-1,0); ya,yb=(a[:,1]-lo[1])/H-.5,(b[:,1]-lo[1])/H-.5; r0=np.ceil(np.minimum(ya,yb)).astype(int); r1=np.ceil(np.maximum(ya,yb)).astype(int); c=r1-r0
            if not c.sum(): continue
            i=np.repeat(np.arange(len(P)),c); j=np.concatenate([np.arange(x,y) for x,y in zip(r0,r1) if y>x]); t=(j-ya[i])/(yb[i]-ya[i]); x=a[i,0]+t*(b[i,0]-a[i,0]); q=np.clip(np.ceil((x-lo[0])/H-.5).astype(int),0,n[0]); w=(j>=0)&(j<n[1]); np.add.at(G[k],(j[w],q[w]),1)
    return (np.cumsum(G,2)%2==1)[:,:,:-1].transpose(2,1,0)
H=.125; R=float(os.environ.get('R','.25')); BIG=2.5; DEEP=.8
def setup(s):
    global U,S,x0,x1,y1,Z0,Z1
    global H_; n=numbers(s); x0,x1,_,y1,Z0,Z1=n['cab']; wt=n['t'][0]; pt=n['t'][4]; by=y1-pt; z0=Z0+pt; z1=Z1-pt; box=lambda a,b:m3.Manifold.cube([float(q-p) for p,q in zip(a,b)]).translate([float(p) for p in a])
    U=m3.Manifold.batch_boolean([piece(s,'full',p,extra=EX) for p in CAB],m3.OpType.Add)
    U=U+box((x0+wt-.01,-9,z0-.01),(x1-wt+.01,by+.01,z1+.01)); M=4.; w=11.
    S={'side left / back':((x0-M,y1-w,Z0-M),(x0+w,y1+M,Z1+M)),'side right / back':((x1-w,y1-w,Z0-M),(x1+M,y1+M,Z1+M)),'side left / top':((x0-M,-1,Z1-w),(x0+w,y1+M,Z1+M)),'side left / bottom':((x0-M,-1,Z0-M),(x0+w,y1+M,Z0+w)),
     'side right / top':((x1-w,-1,Z1-w),(x1+M,y1+M,Z1+M)),'side right / bottom':((x1-w,-1,Z0-M),(x1+M,y1+M,Z0+w)),'back / top':((x0-M,y1-w,Z1-w),(x1+M,y1+M,Z1+M)),'back / bottom':((x0-M,y1-w,Z0-M),(x1+M,y1+M,Z0+w))}
def look(n,a,b,wide):
    a,b=np.array(a),np.array(b); T=[]; ax=int(np.argmax(b-a)); k=int(np.ceil((b[ax]-a[ax])/40)); out=[]
    for i in range(k):                 # in lengths of 40 mm, 4 mm more at each end
        l,u=a.copy(),b.copy(); l[ax]=max(a[ax],a[ax]+i*40-4); u[ax]=min(b[ax],a[ax]+(i+1)*40+4); q=U^box(l-.01,u+.01); n_=np.ceil((u-l)/H).astype(int); g=raster(q,l,n_)
        fr=N.distance_transform_edt(np.pad(~g,1,constant_values=True))[1:-1,1:-1,1:-1]*H-H/2       # the outside goes on beyond the crop; inside parts are solid
        def ball(r):
            o=fr>=r; L,_=N.label(o); c=[0 if d else -1 for d in(0,)]; ids=set(np.unique(np.concatenate([L[tuple(slice(0,2) if j==m and s==0 else slice(-2,None) if j==m else slice(None) for j in range(3))].ravel() for m in range(3) if m!=ax for s in(0,1) if edge(m,s)])))-{0}
            return N.distance_transform_edt(~np.isin(L,list(ids)))*H<=r
        def edge(m,s): return (a[m]<[x0,-99,Z0][m]) if s==0 else (b[m]>[x1,y1,Z1][m])
        big=ball(BIG); sm=ball(R); dep=N.distance_transform_edt(~big)*H; h=sm&~g&(dep>DEEP); L,c=N.label(h,np.ones((3,3,3)))
        for j,sl in enumerate(N.find_objects(L)):
            v=(L[sl]==j+1).sum()*H**3
            if v<.3: continue
            c0=l+np.array([(s.start+s.stop)/2*H for s in sl])
            if not(a[ax]+i*40<=c0[ax]<a[ax]+(i+1)*40): continue
            m_=(L[sl]==j+1)&(dep[sl]<DEEP+.2); q_=np.argwhere(m_); mo=(np.round(l+(q_.min(0)+[x.start for x in sl])*H,1).tolist(),np.round(l+(q_.max(0)+[x.start for x in sl])*H,1).tolist()) if len(q_) else None
            out.append((np.round(c0,1).tolist(),[round((s.stop-s.start)*H,1) for s in sl],round(float(dep[sl][L[sl]==j+1].max()),1),round(v,1),mo))
    return out
def one(a):
    s,n=a; setup(s); return s,n,[o for o in look(n,*S[n],0) if o[0][1]-o[1][1]/2>1]
if __name__=='__main__':
    O=Out('check_seams'); NM=['side left / back','side left / top','side left / bottom','back / top','back / bottom']          # (the right side is the left one's mirror image)
    for s,n,o in work('check_seams','one',[(s,n) for s in sets(sys.argv[1:]) for n in NM]):
        O(not o,f'{s}: {n}: {len(o)} openings wider than {2*R} mm and deeper than {DEEP} mm'+''.join(f'; at {c}, size {z}, {d} mm deep' for c,z,d,v,m in o[:4]))
    sys.exit(O.end()>0)
